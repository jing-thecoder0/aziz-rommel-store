import { ReactNode, useEffect, useRef, useState } from 'react'
import { A, available, discountPct, fmtDate, fmtTime, money, Product } from '../lib/data'
import { useStore } from '../lib/store'

const P: Record<string, string> = {
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.35-4.35',
  user: 'M20 21a8 8 0 00-16 0M12 11a4 4 0 100-8 4 4 0 000 8z',
  heart: 'M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 00-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 000-7.8z',
  cart: 'M3 3h2l2.2 10.2a2 2 0 002 1.6h7.9a2 2 0 002-1.6L21 6H6M10 19a1 1 0 110 2 1 1 0 010-2zM18 19a1 1 0 110 2 1 1 0 010-2z',
  box: 'M21 8l-9 5-9-5m18 0l-9-5-9 5v8l9 5 9-5V8zM12 13v8',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7zM7 20a2 2 0 100-4 2 2 0 000 4zM18 20a2 2 0 100-4 2 2 0 000 4z',
  check: 'M5 12l4 4L19 6',
  logout: 'M10 17l5-5-5-5M15 12H3M14 3h5a2 2 0 012 2v14a2 2 0 01-2 2h-5',
  menu: 'M4 6h16M4 12h16M4 18h16',
  x: 'M18 6L6 18M6 6l12 12',
  down: 'M6 9l6 6 6-6',
  right: 'M9 6l6 6-6 6',
  left: 'M15 6l-6 6 6 6',
  arrow: 'M5 12h14M12 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  trash: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6M14 10v6',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 018 0v4',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  eye: 'M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  eyeoff: 'M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12zM12 9a3 3 0 100 6 3 3 0 000-6zM3 3l18 18',
  pin: 'M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
  card: 'M3 6h18v12H3zM3 10h18M7 15h4',
  bank: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
  message: 'M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z',
  bell: 'M18 16v-5a6 6 0 10-12 0v5l-2 2h16zM10 21h4',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  share: 'M4 12v7h16v-7M12 3v13M8 7l4-4 4 4',
  zoom: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.3-4.3M8 11h6M11 8v6',
  copy: 'M9 9h11v11H9zM5 15V4h11',
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  award: 'M12 14a6 6 0 100-12 6 6 0 000 12zM8.5 13L7 22l5-3 5 3-1.5-9',
  refresh: 'M20 11a8 8 0 00-14-4L4 9M4 5v4h4M4 13a8 8 0 0014 4l2-2M20 19v-4h-4',
  headset: 'M4 14v-2a8 8 0 0116 0v2M4 14h3v5H4zM17 14h3v5h-3zM20 19c0 2-2 3-5 3',
  filter: 'M3 5h18l-7 8v6l-4 2v-8z',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',
  tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01',
  wallet: 'M3 7h16a2 2 0 012 2v10H5a2 2 0 01-2-2zM3 7l2-3h12M16 14h3',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
  print: 'M6 9V3h12v6M6 18H4v-8h16v8h-2M6 14h12v7H6z',
  alert: 'M12 3l10 18H2zM12 10v4M12 17h.01',
  info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8h.01',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  star: 'M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z',
  external: 'M7 17L17 7M8 7h9v9',
}
export function Icon({ name, size = 22, fill = 'none' }: { name: string; size?: number; fill?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name] || P.box} /></svg>
}

export function Logo({ onClick }: { onClick: () => void }) {
  return <button className="logo" onClick={onClick} aria-label="Aziz&Rommel Store home"><img src={`${A}32e2a.svg`} alt="" /><span><b>Aziz&Rommel STORE</b><small>SMART TECH. BETTER LIFE.</small></span></button>
}

export const Spinner = ({ size = 16 }: { size?: number }) => <span className="spinner" style={{ width: size, height: size }} aria-label="Loading" />

export function Btn({ loading, children, className = 'primary', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return <button {...rest} className={`${className}${loading ? ' is-loading' : ''}`} disabled={rest.disabled || loading}>{loading && <Spinner />}{children}</button>
}

export function Stars({ value, size = 13 }: { value: number; size?: number }) {
  return <span className="stars-rating" style={{ ['--pct' as string]: `${(value / 5) * 100}%`, fontSize: size }} role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>★★★★★</span>
}

export function Empty({ icon = 'box', title, text, action, actionLabel = 'Start Shopping' }: { icon?: string; title: string; text: string; action?: () => void; actionLabel?: string }) {
  return <div className="empty"><span><Icon name={icon} size={38} /></span><h2>{title}</h2><p>{text}</p>{action && <button className="primary" onClick={action}>{actionLabel}</button>}</div>
}

export function PageShell({ title, eyebrow = 'AZIZ&ROMMEL STORE', actions, children }: { title: string; eyebrow?: string; actions?: ReactNode; children: ReactNode }) {
  return <div className="page-shell"><div className="page-title"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1></div>{actions}</div>{children}</div>
}

export function Skeleton() {
  return <div className="skeleton-page" aria-busy="true" aria-label="Loading page"><div className="sk sk-hero" /><div className="sk-row">{[0, 1, 2, 3].map(i => <div className="sk sk-card" key={i} />)}</div></div>
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`status s-${status.toLowerCase().replace(/\s/g, '-')}`}>{status}</span>
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = prev }
  }, [onClose])
  return (
    <div className="modal-overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><h3>{title}</h3><button aria-label="Close dialog" onClick={onClose}><Icon name="x" size={20} /></button></div>
        {children}
      </div>
    </div>
  )
}

export function ConfirmDialog() {
  const { confirmState: c, resolveConfirm } = useStore()
  if (!c) return null
  return (
    <Modal title={c.title} onClose={() => resolveConfirm(false)}>
      <p className="modal-text">{c.message}</p>
      <div className="modal-actions"><button className="outline" onClick={() => resolveConfirm(false)}>Cancel</button><button className={c.danger ? 'danger' : 'primary'} onClick={() => resolveConfirm(true)}>{c.confirmLabel || 'Confirm'}</button></div>
    </Modal>
  )
}

export function Toasts() {
  const { toasts, dismissToast } = useStore()
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map(t => (
        <div className={`toast t-${t.type}`} key={t.id} role={t.type === 'error' ? 'alert' : 'status'}>
          <Icon name={t.type === 'success' ? 'check' : t.type === 'error' ? 'alert' : 'info'} size={18} /><span>{t.text}</span>
          <button aria-label="Dismiss notification" onClick={() => dismissToast(t.id)}><Icon name="x" size={14} /></button>
        </div>
      ))}
    </div>
  )
}

export function ProductCard({ p }: { p: Product }) {
  const { go, addToCart, toggleWish, user, sold } = useStore()
  const left = available(p, sold)
  const saved = !!user?.wishlist.includes(p.id)
  return (
    <article className="product-card">
      <button className={`heart${saved ? ' saved' : ''}`} onClick={() => toggleWish(p.id)} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} aria-pressed={saved}><Icon name="heart" size={18} fill={saved ? 'currentColor' : 'none'} /></button>
      {(p.badge || discountPct(p) >= 8) && <span className="badge">{p.badge || `-${discountPct(p)}%`}</span>}
      <button className="product-image" onClick={() => go(`/product/${p.id}`)} aria-label={`View ${p.name}`}><img src={A + p.image} alt={p.name} loading="lazy" /></button>
      <button className="product-name" onClick={() => go(`/product/${p.id}`)} title={p.name}>{p.name}</button>
      <p className="rating-line"><Stars value={p.rating} /> <small>{p.rating.toFixed(1)} ({p.reviews.toLocaleString()})</small></p>
      <p className="price">{money(p.price)} <del>{money(p.oldPrice)}</del></p>
      {left > 0 && left <= 5 && <p className="low-stock">Only {left} left</p>}
      {left > 0 ? <button className="primary wide" onClick={() => addToCart(p.id)}><Icon name="cart" size={17} /> Add to Cart</button> : <button className="outline wide" onClick={() => go(`/product/${p.id}`)}>Out of stock · View</button>}
    </article>
  )
}

// ---------- Demo chat ----------
export const riderReply = (text: string, status: string) => {
  const t = text.toLowerCase()
  if (status === 'Delivered') return 'Your parcel was already delivered. Thank you for shopping with us! Let me know if anything is wrong.'
  if (/where|eta|arrive|long|when|far/.test(t)) return status === 'Out for Delivery' ? "I'm about 15 minutes away from your address. See you soon!" : "Your parcel isn't with me yet, but it will be handed over shortly. I'll message you as soon as I'm on my way."
  if (/gate|landmark|address|location|house|direction/.test(t)) return "Noted! I'll look for the gate and landmark you described. I'll call if I can't find the spot."
  if (/call|phone|number/.test(t)) return 'Sure, I will give you a call when I am near. Please keep your phone on.'
  if (/cod|pay|cash|change/.test(t)) return 'For cash on delivery, please prepare the exact amount if possible. Thank you!'
  if (/thank|salamat|ok|okay/.test(t)) return "You're welcome! Always happy to help."
  return 'Got it! I will take note of that. Is there anything else I can help you with?'
}
export const sellerReply = (text: string) => {
  const t = text.toLowerCase()
  if (/stock|available|avail/.test(t)) return 'Yes, the item is available and ready to ship. Place your order and it goes out within 24 hours.'
  if (/warrant|guarantee/.test(t)) return 'All items come with a 1 year official warranty. Keep your order receipt for claims.'
  if (/return|refund|exchange/.test(t)) return 'You can return unopened items within 7 days of delivery. Open the Help Center for the full policy.'
  if (/discount|promo|voucher|coupon|price/.test(t)) return 'Try the promo codes WELCOME50, TECH10 or FREESHIP at checkout!'
  if (/ship|deliver/.test(t)) return 'Standard delivery takes 2–3 business days, and Express arrives the next business day.'
  if (/thank|salamat/.test(t)) return "You're most welcome! Let us know if you need anything else."
  return 'Thanks for your message! A store representative will help you right away. Is there anything specific you would like to know?'
}

export function ChatModal({ threadKey, title, subtitle, greeting, reply, quick, onClose }: { threadKey: string; title: string; subtitle: string; greeting: string; reply: (t: string) => string; quick: string[]; onClose: () => void }) {
  const { user, updateUser, confirm, toast } = useStore()
  const msgs = user?.chats[threadKey] || []
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  const push = (from: 'me' | 'them', t: string) =>
    updateUser(u => ({ ...u, chats: { ...u.chats, [threadKey]: [...(u.chats[threadKey] || []), { id: `${Date.now()}-${Math.random()}`, from, text: t, time: new Date().toISOString() }] } }))

  useEffect(() => {
    updateUser(u => (u.chats[threadKey]?.length ? u : { ...u, chats: { ...u.chats, [threadKey]: [{ id: 'greeting', from: 'them', text: greeting, time: new Date().toISOString() }] } }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs.length, typing])

  const send = (raw = text) => {
    const v = raw.trim()
    if (!v) return
    push('me', v)
    setText('')
    setTyping(true)
    setTimeout(() => { push('them', reply(v)); setTyping(false) }, 1000 + Math.random() * 800)
  }
  const clear = async () => {
    if (!(await confirm({ title: 'Clear conversation?', message: 'This removes the message history for this chat.', confirmLabel: 'Clear', danger: true }))) return
    updateUser(u => { const c = { ...u.chats }; delete c[threadKey]; return { ...u, chats: c } })
    toast('info', 'Conversation cleared.')
    onClose()
  }
  return (
    <Modal title={title} onClose={onClose}>
      <div className="chat">
        <div className="chat-sub"><span><i className="online" /> {subtitle}</span><button className="text-button" onClick={clear}>Clear</button></div>
        <div className="chat-log" aria-live="polite">
          {msgs.length > 0 && <p className="chat-date">{fmtDate(msgs[0].time)}</p>}
          {msgs.map(m => <div className={`bubble ${m.from}`} key={m.id}><p>{m.text}</p><small>{fmtTime(m.time)}</small></div>)}
          {typing && <div className="bubble them typing"><p><i /><i /><i /></p></div>}
          <div ref={end} />
        </div>
        <div className="chat-quick">{quick.map(q => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>
        <form className="chat-input" onSubmit={e => { e.preventDefault(); send() }}>
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message…" aria-label="Message" maxLength={300} autoFocus />
          <button className="primary" disabled={!text.trim()} aria-label="Send message"><Icon name="send" size={18} /></button>
        </form>
      </div>
    </Modal>
  )
}

export function CallDialog({ name, onClose }: { name: string; onClose: () => void }) {
  const [sec, setSec] = useState(-3)
  useEffect(() => { const t = setInterval(() => setSec(s => s + 1), 1000); return () => clearInterval(t) }, [])
  const mm = String(Math.floor(Math.max(sec, 0) / 60)).padStart(2, '0'), ss = String(Math.max(sec, 0) % 60).padStart(2, '0')
  return (
    <Modal title="Phone call" onClose={onClose}>
      <div className="call"><span className="call-avatar"><Icon name="phone" size={34} /></span><h3>{name}</h3><p>{sec < 0 ? 'Calling…' : `Connected · ${mm}:${ss}`}</p><small>Demo call — no real phone call is made.</small><button className="danger" onClick={onClose}>End call</button></div>
    </Modal>
  )
}

export function Benefits({ three }: { three?: boolean }) {
  const items = [['box', '100% Genuine Products', 'Products you can trust'], ['shield', 'Official Warranty', 'Shop with confidence'], ['lock', 'Secure Checkout', 'Protected, every time'], ['truck', 'Fast Delivery', 'Nationwide shipping']]
  return <div className={`benefits${three ? ' three' : ''}`}>{items.slice(0, three ? 3 : 4).map(x => <div key={x[1]}><span><Icon name={x[0]} /></span><p><b>{x[1]}</b><small>{x[2]}</small></p></div>)}</div>
}
