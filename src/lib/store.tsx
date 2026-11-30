import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Address, available, blankUser, CartItem, getProduct, isEmailLike, Order, OrderItem, Review, UserData } from './data'

type ToastType = 'success' | 'error' | 'info'
export type Toast = { id: number; type: ToastType; text: string }
export type ConfirmOpts = { title: string; message: string; confirmLabel?: string; danger?: boolean }

const read = <T,>(key: string, fallback: T): T => {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback } catch { return fallback }
}
const write = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full or blocked */ } }

// Accounts saved by the first version of the site used a different shape; upgrade them in place.
function normalize(raw: any): UserData {
  const base = blankUser(raw.email, raw.name || raw.email, raw.password || '')
  const orders: Order[] = (raw.orders || []).map((o: any): Order => {
    if (o.items?.[0]?.productId) return o
    const items: OrderItem[] = (o.items || []).map((it: any) => {
      const p = getProduct(it.id)
      return { productId: it.id, name: p?.name || 'Product', image: p?.image || '', variation: it.variation, qty: it.qty, price: p?.price || 0, oldPrice: p?.oldPrice || 0 }
    })
    return {
      id: o.id, date: isNaN(Date.parse(o.date)) ? new Date().toISOString() : o.date, items,
      subtotal: o.total || 0, savings: 0, discount: 0, shipping: 0, shippingMethod: 'Standard', total: o.total || 0,
      payment: { method: o.payment || 'COD', detail: '', status: 'Paid' },
      address: { id: 'legacy', label: 'Home', name: raw.name, phone: raw.phone || '', region: '', province: '', city: '', barangay: '', street: String(o.address || ''), postal: '' },
    }
  })
  return { ...base, ...raw, orders, addresses: (raw.addresses || []).filter((a: any) => typeof a === 'object'), notifications: (raw.notifications || []).map((n: any, i: number) => typeof n === 'string' ? { id: `n${i}`, text: n, date: new Date().toISOString(), read: false } : n), chats: raw.chats || {} }
}

function loadAccounts(): Record<string, UserData> {
  const v2 = read<Record<string, any> | null>('aziz-accounts-v2', null)
  const src = v2 ?? read<Record<string, any>>('aziz-accounts', {})
  const out: Record<string, UserData> = {}
  Object.keys(src).forEach(k => { out[k] = normalize(src[k]) })
  return out
}

const parse = (h: string) => {
  const raw = h.replace(/^#/, '') || '/'
  const [path, qs] = raw.split('?')
  return { path: path || '/', params: new URLSearchParams(qs || '') }
}

interface Store {
  path: string
  segs: string[]
  params: URLSearchParams
  go: (p: string) => void
  user?: UserData
  guest: UserData
  accounts: Record<string, UserData>
  login: (email: string, pw: string) => string | null
  register: (name: string, email: string, pw: string) => string | null
  resetPassword: (email: string, pw: string) => string | null
  logout: () => void
  updateUser: (fn: (u: UserData) => UserData) => void
  needLogin: (why?: string) => void
  returnTo: string
  setReturnTo: (p: string) => void
  addToCart: (id: string, qty?: number, variation?: string) => boolean
  buyNowItem: CartItem | null
  buyNow: (id: string, qty: number, variation: string) => void
  clearBuyNow: () => void
  toggleWish: (id: string) => void
  sold: Record<string, number>
  reviews: Review[]
  addReview: (r: Omit<Review, 'id' | 'date' | 'email' | 'author'>) => string | null
  deleteReview: (id: string) => void
  placeOrder: (o: Order, saveAddress: boolean) => void
  nextOrderId: () => string
  cancelOrder: (id: string) => void
  toasts: Toast[]
  toast: (type: ToastType, text: string) => void
  dismissToast: (id: number) => void
  confirm: (o: ConfirmOpts) => Promise<boolean>
  confirmState: ConfirmOpts | null
  resolveConfirm: (v: boolean) => void
  query: string
  setQuery: (s: string) => void
  shopCat: string
  setShopCat: (s: string) => void
  shopSort: string
  setShopSort: (s: string) => void
  now: number
}

const Ctx = createContext<Store>(null as unknown as Store)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [hash, setHash] = useState(location.hash)
  const [accounts, setAccounts] = useState<Record<string, UserData>>(loadAccounts)
  const [email, setEmail] = useState(() => localStorage.getItem('aziz-current') || '')
  const [reviews, setReviews] = useState<Review[]>(() => read('aziz-reviews', []))
  const [sold, setSold] = useState<Record<string, number>>(() => read('aziz-sold', {}))
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(() => read('aziz-buynow', null))
  const [toasts, setToasts] = useState<Toast[]>([])
  const [confirmState, setConfirmState] = useState<ConfirmOpts | null>(null)
  const confirmRef = useRef<((v: boolean) => void) | null>(null)
  const [query, setQuery] = useState('')
  const [shopCat, setShopCat] = useState('All')
  const [shopSort, setShopSort] = useState('popular')
  const [returnTo, setReturnTo] = useState('/')
  const [now, setNow] = useState(Date.now())

  const { path, params } = parse(hash)
  const segs = path.split('/').filter(Boolean)
  const user = email ? accounts[email] : undefined
  const guest = useMemo(() => blankUser('', 'Guest', ''), [])

  useEffect(() => {
    const on = () => setHash(location.hash)
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 5000); return () => clearInterval(t) }, [])
  useEffect(() => write('aziz-accounts-v2', accounts), [accounts])
  useEffect(() => write('aziz-reviews', reviews), [reviews])
  useEffect(() => write('aziz-sold', sold), [sold])
  useEffect(() => write('aziz-buynow', buyNowItem), [buyNowItem])
  useEffect(() => { if (email && !accounts[email]) { localStorage.removeItem('aziz-current'); setEmail('') } }, [email, accounts])

  const go = useCallback((p: string) => {
    if (location.hash.replace(/^#/, '') === p) { scrollTo({ top: 0 }); return }
    location.hash = p
    scrollTo({ top: 0 })
  }, [])

  const toast = useCallback((type: ToastType, text: string) => {
    const id = Date.now() + Math.random()
    setToasts(t => [...t.slice(-3), { id, type, text }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200)
  }, [])
  const dismissToast = useCallback((id: number) => setToasts(t => t.filter(x => x.id !== id)), [])

  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>(res => { confirmRef.current = res; setConfirmState(o) }), [])
  const resolveConfirm = useCallback((v: boolean) => { confirmRef.current?.(v); confirmRef.current = null; setConfirmState(null) }, [])

  const updateUser = useCallback((fn: (u: UserData) => UserData) => {
    setAccounts(prev => (email && prev[email] ? { ...prev, [email]: fn(prev[email]) } : prev))
  }, [email])

  const needLogin = useCallback((why = 'continue') => {
    setReturnTo(parse(location.hash).path)
    toast('info', `Please sign in to ${why}.`)
    go('/login')
  }, [go, toast])

  const login = (e: string, pw: string) => {
    const key = e.trim().toLowerCase()
    if (!isEmailLike(key)) return 'Enter an email-like address, for example name@example.com.'
    if (!pw) return 'Enter your password.'
    const acc = accounts[key]
    if (!acc) return 'No account found for that email. Create an account first.'
    if (acc.password !== pw) return 'Incorrect password. Try again or reset your password.'
    localStorage.setItem('aziz-current', key)
    setEmail(key)
    return null
  }
  const register = (name: string, e: string, pw: string) => {
    const key = e.trim().toLowerCase()
    if (!isEmailLike(key)) return 'Enter an email-like address, for example name@example.com.'
    if (!pw) return 'Choose a password.'
    if (accounts[key]) return 'An account with this email already exists. Try signing in.'
    const u = blankUser(key, name.trim() || key.split('@')[0], pw)
    u.notifications = [{ id: 'welcome', text: 'Welcome to Aziz&Rommel Store! Your account is ready.', date: new Date().toISOString(), read: false }]
    setAccounts(prev => ({ ...prev, [key]: u }))
    localStorage.setItem('aziz-current', key)
    setEmail(key)
    return null
  }
  const resetPassword = (e: string, pw: string) => {
    const key = e.trim().toLowerCase()
    if (!isEmailLike(key)) return 'Enter an email-like address.'
    if (!accounts[key]) return 'No demo account uses that email.'
    if (!pw) return 'Enter a new password.'
    setAccounts(prev => ({ ...prev, [key]: { ...prev[key], password: pw } }))
    return null
  }
  const logout = () => { localStorage.removeItem('aziz-current'); setEmail('') }

  const addToCart = (id: string, qty = 1, variation?: string) => {
    if (!user) { needLogin('add items to your cart'); return false }
    const p = getProduct(id)
    if (!p) return false
    const vn = variation || p.variations[0].name
    const avail = available(p, sold)
    const have = user.cart.find(x => x.id === id && x.variation === vn)?.qty || 0
    if (avail <= 0) { toast('error', `${p.name} is out of stock.`); return false }
    if (have + qty > avail) { toast('error', `Only ${avail} unit${avail > 1 ? 's' : ''} of ${p.name} available${have ? ` (${have} already in your cart)` : ''}.`); return false }
    updateUser(u => {
      const f = u.cart.find(x => x.id === id && x.variation === vn)
      return { ...u, cart: f ? u.cart.map(x => (x === f ? { ...x, qty: x.qty + qty } : x)) : [...u.cart, { id, qty, variation: vn }] }
    })
    toast('success', `${p.name} added to your cart.`)
    return true
  }
  const buyNow = (id: string, qty: number, variation: string) => {
    if (!user) { needLogin('buy this item'); return }
    const p = getProduct(id)!
    if (available(p, sold) < qty) { toast('error', `Only ${available(p, sold)} unit(s) available.`); return }
    setBuyNowItem({ id, qty, variation })
    go('/checkout')
  }
  const toggleWish = (id: string) => {
    if (!user) { needLogin('save items to your wishlist'); return }
    const has = user.wishlist.includes(id)
    updateUser(u => ({ ...u, wishlist: has ? u.wishlist.filter(x => x !== id) : [...u.wishlist, id] }))
    toast(has ? 'info' : 'success', has ? 'Removed from your wishlist.' : 'Saved to your wishlist.')
  }

  const addReview = (r: Omit<Review, 'id' | 'date' | 'email' | 'author'>) => {
    if (!user) { needLogin('write a review'); return 'Sign in required.' }
    if (reviews.some(x => x.productId === r.productId && x.email === user.email)) return 'You have already reviewed this product.'
    if (r.text.trim().length < 10) return 'Please write at least 10 characters.'
    setReviews(prev => [{ ...r, id: `r-${Date.now()}`, author: user.name, email: user.email, date: new Date().toISOString() }, ...prev])
    return null
  }
  const deleteReview = (id: string) => setReviews(prev => prev.filter(r => r.id !== id))

  const nextOrderId = () => {
    const seq = read<number>('aziz-order-seq', 124) + 1
    write('aziz-order-seq', seq)
    return `AR-${new Date().getFullYear()}-${String(seq).padStart(5, '0')}`
  }
  const placeOrder = (o: Order, saveAddress: boolean) => {
    const wasBuyNow = !!buyNowItem
    updateUser(u => ({
      ...u,
      phone: u.phone || o.address.phone,
      orders: [o, ...u.orders],
      cart: wasBuyNow ? u.cart : [],
      coupon: wasBuyNow ? u.coupon : undefined,
      addresses: saveAddress && !u.addresses.some(a => a.id === o.address.id) ? [...u.addresses, o.address] : u.addresses,
      notifications: [{ id: `n-${o.id}`, text: `Order #${o.id} has been placed successfully.`, date: o.date, read: false, link: `/orders/${o.id}` }, ...u.notifications],
    }))
    setSold(s => { const n = { ...s }; o.items.forEach(i => { n[i.productId] = (n[i.productId] || 0) + i.qty }); return n })
    setBuyNowItem(null)
  }

  const cancelOrder = (id: string) => {
    const o = user?.orders.find(x => x.id === id)
    if (!o || o.cancelledAt) return
    const at = new Date().toISOString()
    updateUser(u => ({
      ...u,
      orders: u.orders.map(x => (x.id === id ? { ...x, cancelledAt: at } : x)),
      notifications: [{ id: `c-${id}`, text: `Order #${id} was cancelled.`, date: at, read: false, link: `/orders/${id}` }, ...u.notifications],
    }))
    setSold(s => { const n = { ...s }; o.items.forEach(i => { n[i.productId] = Math.max(0, (n[i.productId] || 0) - i.qty) }); return n })
  }

  const value: Store = {
    path, segs, params, go, user, guest, accounts, login, register, resetPassword, logout, updateUser, needLogin, returnTo, setReturnTo,
    addToCart, buyNowItem, buyNow, clearBuyNow: () => setBuyNowItem(null), toggleWish, sold, reviews, addReview, deleteReview, placeOrder, nextOrderId, cancelOrder,
    toasts, toast, dismissToast, confirm, confirmState, resolveConfirm, query, setQuery, shopCat, setShopCat, shopSort, setShopSort, now,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export type { Address }
