import { ReactNode, useState } from 'react'
import { A, available, COUPONS, discountPct, FREE_SHIPPING_MIN, getProduct, money, priceLines, unitOldPrice, unitPrice } from '../lib/data'
import { useStore } from '../lib/store'
import { Empty, Icon, PageShell, Stars } from '../components/ui'

type Line = { price: number; oldPrice: number; qty: number }
export function Summary({ lines, shipping = 'Standard', coupon, title = 'Order Summary', children }: { lines: Line[]; shipping?: string; coupon?: string; title?: string; children?: ReactNode }) {
  const t = priceLines(lines, shipping, coupon)
  return (
    <aside className="summary card">
      <h2>{title}</h2>
      <p><span>Subtotal ({t.count} item{t.count === 1 ? '' : 's'})</span><b>{money(t.subtotal)}</b></p>
      {t.savings > 0 && <p className="green"><span>Product savings</span><b>−{money(t.savings)}</b></p>}
      <p className={t.discount ? 'green' : ''}><span>Promo discount{coupon && t.discount ? ` (${coupon})` : ''}</span><b>{t.discount ? `−${money(t.discount)}` : money(0)}</b></p>
      <p><span>Shipping</span><b>{t.shipping ? money(t.shipping) : 'Free'}</b></p>
      <hr />
      <p className="total"><span>Total</span><b>{money(t.total)}</b></p>
      {children}
    </aside>
  )
}

export function Cart() {
  const { user, guest, go, updateUser, confirm, toast, sold, clearBuyNow } = useStore()
  const u = user || guest
  const [code, setCode] = useState('')
  const [codeErr, setCodeErr] = useState('')
  const lines = u.cart.map((c, i) => ({ c, i, p: getProduct(c.id)! })).filter(x => x.p)
  const priced = lines.map(({ c, p }) => ({ price: unitPrice(p, c.variation), oldPrice: unitOldPrice(p, c.variation), qty: c.qty }))
  const subtotal = priced.reduce((s, l) => s + l.price * l.qty, 0)

  const setQty = (i: number, qty: number, max: number) => {
    if (qty > max) return toast('error', `Only ${max} available in stock.`)
    updateUser(x => ({ ...x, cart: x.cart.map((it, n) => (n === i ? { ...it, qty } : it)) }))
  }
  const remove = async (i: number, name: string) => {
    if (!(await confirm({ title: 'Remove item?', message: `Remove ${name} from your cart?`, confirmLabel: 'Remove', danger: true }))) return
    updateUser(x => ({ ...x, cart: x.cart.filter((_, n) => n !== i) }))
    toast('info', `${name} removed from your cart.`)
  }
  const saveLater = (i: number, id: string) => {
    updateUser(x => ({ ...x, cart: x.cart.filter((_, n) => n !== i), wishlist: x.wishlist.includes(id) ? x.wishlist : [...x.wishlist, id] }))
    toast('success', 'Moved to your wishlist.')
  }
  const clearAll = async () => {
    if (!(await confirm({ title: 'Clear your cart?', message: 'All items will be removed from your cart.', confirmLabel: 'Clear cart', danger: true }))) return
    updateUser(x => ({ ...x, cart: [], coupon: undefined }))
    toast('info', 'Your cart was cleared.')
  }
  const apply = () => {
    const c = code.trim().toUpperCase()
    if (!COUPONS[c]) return setCodeErr('Invalid promo code. Try WELCOME50, TECH10 or FREESHIP.')
    if (subtotal < COUPONS[c].min) return setCodeErr(`This code needs a minimum purchase of ${money(COUPONS[c].min).replace('.00', '')}.`)
    setCodeErr(''); setCode('')
    updateUser(x => ({ ...x, coupon: c }))
    toast('success', `Promo code ${c} applied.`)
  }
  const toFree = FREE_SHIPPING_MIN - subtotal

  if (!lines.length) return <PageShell title="Your Cart"><Empty icon="cart" title="Your cart is empty" text="Browse our latest technology and add something you love." action={() => go('/shop')} /></PageShell>
  return (
    <PageShell title={`Your Cart (${u.cart.reduce((s, x) => s + x.qty, 0)})`} actions={<button className="outline" onClick={clearAll}><Icon name="trash" size={16} /> Clear cart</button>}>
      <div className="cart-layout">
        <div>
          <div className="free-ship">{toFree > 0 ? <span>Add <b>{money(toFree).replace('.00', '')}</b> more for free standard shipping</span> : <span><Icon name="check" size={16} /> You qualify for free standard shipping!</span>}<i><em style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_MIN) * 100)}%` }} /></i></div>
          <div className="cart-list card">
            {lines.map(({ c, i, p }) => {
              const max = available(p, sold)
              const price = unitPrice(p, c.variation)
              return (
                <div className="cart-row" key={`${c.id}-${c.variation}`}>
                  <button className="cart-img" onClick={() => go(`/product/${p.id}`)} aria-label={`View ${p.name}`}><img src={A + p.image} alt="" /></button>
                  <div className="cart-info">
                    <button className="cart-name" onClick={() => go(`/product/${p.id}`)}>{p.name}</button>
                    <small>{c.variation}</small>
                    <small>{money(price)} each{max <= 5 && <em className="low-stock"> · Only {max} left</em>}</small>
                    <div className="cart-links"><button onClick={() => saveLater(i, p.id)}>Save for later</button><button className="remove" onClick={() => remove(i, p.name)}><Icon name="trash" size={14} /> Remove</button></div>
                  </div>
                  <div className="qty"><button aria-label="Decrease quantity" onClick={() => (c.qty <= 1 ? remove(i, p.name) : setQty(i, c.qty - 1, max))}><Icon name="minus" size={15} /></button><span>{c.qty}</span><button aria-label="Increase quantity" onClick={() => setQty(i, c.qty + 1, max)}><Icon name="plus" size={15} /></button></div>
                  <b className="line-total">{money(price * c.qty)}</b>
                </div>
              )
            })}
          </div>
        </div>
        <Summary lines={priced} coupon={u.coupon}>
          {u.coupon ? <div className="coupon-applied"><span><Icon name="tag" size={16} /> {u.coupon} applied</span><button className="text-button" onClick={() => updateUser(x => ({ ...x, coupon: undefined }))}>Remove</button></div>
            : <form className="coupon" onSubmit={e => { e.preventDefault(); apply() }}><input value={code} onChange={e => { setCode(e.target.value); setCodeErr('') }} placeholder="Promo code" aria-label="Promo code" /><button className="outline">Apply</button></form>}
          {codeErr && <p className="error small">{codeErr}</p>}
          <button className="primary wide" onClick={() => { clearBuyNow(); go('/checkout') }}>Proceed to Checkout</button>
          <button className="text-button center" onClick={() => go('/shop')}>Continue shopping</button>
          <small className="fine">Taxes included. Simulated checkout only.</small>
        </Summary>
      </div>
    </PageShell>
  )
}

export function Wishlist() {
  const { user, guest, go, updateUser, addToCart, buyNow, toast, sold, confirm } = useStore()
  const u = user || guest
  const items = u.wishlist.map(getProduct).filter(Boolean) as NonNullable<ReturnType<typeof getProduct>>[]
  const remove = (id: string) => { updateUser(x => ({ ...x, wishlist: x.wishlist.filter(w => w !== id) })); toast('info', 'Removed from your wishlist.') }
  const move = (id: string) => { if (addToCart(id)) updateUser(x => ({ ...x, wishlist: x.wishlist.filter(w => w !== id) })) }
  const moveAll = () => {
    let n = 0
    items.forEach(p => { if (available(p, sold) > 0 && addToCart(p.id)) n++ })
    if (n) updateUser(x => ({ ...x, wishlist: x.wishlist.filter(w => !items.some(p => p.id === w && available(p, sold) > 0)) }))
  }
  const clear = async () => { if (await confirm({ title: 'Clear wishlist?', message: 'Remove every saved product from your wishlist?', confirmLabel: 'Clear', danger: true })) updateUser(x => ({ ...x, wishlist: [] })) }
  if (!items.length) return <PageShell title="My Wishlist"><Empty icon="heart" title="Your wishlist is waiting" text="Save products here and move them to your cart anytime." action={() => go('/shop')} /></PageShell>
  return (
    <PageShell title={`My Wishlist (${items.length})`} actions={<div className="head-actions"><button className="outline" onClick={clear}>Clear all</button><button className="primary" onClick={moveAll}><Icon name="cart" size={16} /> Move all to cart</button></div>}>
      <div className="product-grid four">
        {items.map(p => {
          const left = available(p, sold)
          return (
            <article className="product-card" key={p.id}>
              <button className="heart saved" aria-label="Remove from wishlist" onClick={() => remove(p.id)}><Icon name="x" size={16} /></button>
              {discountPct(p) >= 8 && <span className="badge">-{discountPct(p)}%</span>}
              <button className="product-image" onClick={() => go(`/product/${p.id}`)} aria-label={`View ${p.name}`}><img src={A + p.image} alt={p.name} /></button>
              <button className="product-name" onClick={() => go(`/product/${p.id}`)}>{p.name}</button>
              <p className="rating-line"><Stars value={p.rating} /> <small>{p.rating.toFixed(1)} ({p.reviews.toLocaleString()})</small></p>
              <p className="price">{money(p.price)} <del>{money(p.oldPrice)}</del></p>
              {left > 0 ? <div className="card-actions"><button className="outline" onClick={() => move(p.id)}>Move to Cart</button><button className="primary" onClick={() => { updateUser(x => ({ ...x, wishlist: x.wishlist.filter(w => w !== p.id) })); buyNow(p.id, 1, p.variations[0].name) }}>Buy Now</button></div> : <button className="outline wide" disabled>Out of stock</button>}
            </article>
          )
        })}
      </div>
    </PageShell>
  )
}
