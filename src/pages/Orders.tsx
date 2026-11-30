import { useState } from 'react'
import { A, addressLine, etaRange, fmtDate, fmtDateTime, money, Order, orderStatus, STAGES, stageIndex } from '../lib/data'
import { useStore } from '../lib/store'
import { CallDialog, ChatModal, Empty, Icon, PageShell, riderReply, sellerReply, StatusBadge } from '../components/ui'

const useOrder = (id?: string) => {
  const { user, now } = useStore()
  const order = user?.orders.find(o => o.id === id)
  return { order, now, status: order ? orderStatus(order, now) : '' }
}
const thumbs = (o: Order) => <div className="order-products">{o.items.slice(0, 4).map((x, i) => <img key={i} src={A + x.image} alt={x.name} title={x.name} />)}{o.items.length > 4 && <span>+{o.items.length - 4}</span>}</div>

function RiderActions({ order, status }: { order: Order; status: string }) {
  const [chat, setChat] = useState(false)
  const [call, setCall] = useState(false)
  return (
    <>
      <button className="outline" onClick={() => setCall(true)}><Icon name="phone" size={17} /> Call Rider</button>
      <button className="outline" onClick={() => setChat(true)}><Icon name="message" size={17} /> Message Rider</button>
      {call && <CallDialog name="Elmer A. Bonior" onClose={() => setCall(false)} />}
      {chat && <ChatModal threadKey={`rider-${order.id}`} title="Message Rider" subtitle={`Elmer A. Bonior · Order #${order.id}`} greeting={`Hello ${order.address.name.split(' ')[0]}! I'm Elmer, your delivery rider for order #${order.id}. Message me if you need anything.`} reply={t => riderReply(t, status)} quick={['Where are you now?', 'Please call me', 'Leave at the gate']} onClose={() => setChat(false)} />}
    </>
  )
}

export function Orders() {
  const { user, guest, go, now } = useStore()
  const u = user || guest
  const [tab, setTab] = useState('All')
  const [q, setQ] = useState('')
  const tabs = ['All', 'To Ship', 'Out for Delivery', 'Delivered', 'Cancelled']
  const list = u.orders.filter(o => {
    const s = orderStatus(o, now)
    const okTab = tab === 'All' || (tab === 'To Ship' ? s === 'Confirmed' || s === 'Preparing' : s === tab)
    const term = q.trim().toLowerCase()
    return okTab && (!term || o.id.toLowerCase().includes(term) || o.items.some(i => i.name.toLowerCase().includes(term)))
  })
  if (!u.orders.length) return <PageShell title="Order History"><Empty icon="box" title="No orders yet" text="Your completed purchases will appear here automatically." action={() => go('/shop')} /></PageShell>
  return (
    <PageShell title="Order History" actions={<button className="outline" onClick={() => go('/tracking')}><Icon name="truck" size={17} /> Track an order</button>}>
      <div className="order-tools"><div className="chips">{tabs.map(t => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</div><label className="mini-search"><Icon name="search" size={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search order no. or product" aria-label="Search orders" /></label></div>
      {!list.length ? <Empty icon="search" title="No matching orders" text="No orders match this filter or search." action={() => { setTab('All'); setQ('') }} actionLabel="Show all orders" /> : (
        <div className="orders">
          {list.map(o => {
            const s = orderStatus(o, now)
            return (
              <article className="order-card card" key={o.id}>
                <div className="order-head"><div><b>Order #{o.id}</b><small>{fmtDateTime(o.date)}</small></div><StatusBadge status={s} /></div>
                <div className="order-lines">{o.items.slice(0, 2).map((i, n) => <div key={n}><img src={A + i.image} alt="" /><p><b>{i.name}</b><small>{i.variation} · Qty {i.qty}</small></p><span>{money(i.price * i.qty)}</span></div>)}{o.items.length > 2 && <small className="muted">+ {o.items.length - 2} more item{o.items.length - 2 > 1 ? 's' : ''}</small>}</div>
                <div className="order-foot"><p><span>{o.payment.method}</span><small>{o.payment.status}</small></p><p><span>Total</span><b>{money(o.total)}</b></p>
                  <div className="order-actions"><button className="primary" onClick={() => go(`/orders/${o.id}`)}>View Details</button>{s !== 'Cancelled' && <button className="outline" onClick={() => go(`/tracking/${o.id}`)}>Track Order</button>}</div></div>
              </article>
            )
          })}
        </div>
      )}
    </PageShell>
  )
}

export function OrderDetails({ id }: { id: string }) {
  const { go, user, updateUser, confirm, toast, addToCart, cancelOrder } = useStore()
  const { order, now, status } = useOrder(id)
  const [seller, setSeller] = useState(false)
  if (!order) return <PageShell title="Order not found"><Empty icon="box" title="We couldn't find that order" text="It may belong to a different account." action={() => go('/orders')} actionLabel="Back to my orders" /></PageShell>
  const cancellable = status === 'Confirmed' || status === 'Preparing'
  const idx = stageIndex(order, now)
  const cancel = async () => {
    if (await confirm({ title: 'Cancel this order?', message: `Order #${order.id} will be cancelled${order.payment.status === 'Paid' ? ' and your payment refunded (demo)' : ''}. This cannot be undone.`, confirmLabel: 'Cancel order', danger: true })) { cancelOrder(order.id); toast('success', `Order #${order.id} was cancelled.`) }
  }
  const markPaid = () => { updateUser(u => ({ ...u, orders: u.orders.map(o => o.id === order.id ? { ...o, payment: { ...o.payment, status: 'Paid' } } : o) })); toast('success', 'Bank transfer confirmed (demo). Thank you!') }
  const again = () => { let ok = 0; order.items.forEach(i => { if (addToCart(i.productId, i.qty, i.variation)) ok++ }); if (ok) go('/cart') }
  return (
    <PageShell title={`Order #${order.id}`} eyebrow="ORDER DETAILS" actions={<StatusBadge status={status} />}>
      <div className="breadcrumbs plain"><button onClick={() => go('/orders')}><Icon name="left" size={14} /> My Orders</button> › <b>Order #{order.id}</b></div>
      <div className="od-layout">
        <div className="od-main">
          <section className="card od-card">
            <h2>Items ({order.items.reduce((s, i) => s + i.qty, 0)})</h2>
            {order.items.map((i, n) => (
              <div className="od-item" key={n}>
                <button onClick={() => go(`/product/${i.productId}`)} aria-label={`View ${i.name}`}><img src={A + i.image} alt="" /></button>
                <div><b>{i.name}</b><small>{i.variation}</small><small>Qty {i.qty} × {money(i.price)}</small>{status === 'Delivered' && <button className="text-button" onClick={() => go(`/product/${i.productId}?tab=reviews&write=1`)}>Write a review</button>}</div>
                <b>{money(i.price * i.qty)}</b>
              </div>
            ))}
          </section>
          <section className="card od-card">
            <h2>Order status</h2>
            {status === 'Cancelled' ? <p className="cancelled-note"><Icon name="alert" size={18} /> Cancelled on {fmtDateTime(order.cancelledAt!)}.{order.payment.status === 'Paid' ? ' Your refund will arrive in 3–5 business days (demo).' : ''}</p> : (
              <div className="timeline compact">{STAGES.map((s, i) => <div className={i <= idx ? 'done' : ''} key={s.title}><i>{i <= idx ? '✓' : ''}</i><p><b>{s.title}</b><span>{s.desc}</span></p><small>{i <= idx ? fmtDateTime(Date.parse(order.date) + s.offset) : 'Pending'}</small></div>)}</div>
            )}
          </section>
        </div>
        <aside className="od-side">
          <section className="card od-card">
            <h2>Order summary</h2>
            <dl className="kv"><div><dt>Order number</dt><dd>#{order.id}</dd></div><div><dt>Order date</dt><dd>{fmtDateTime(order.date)}</dd></div><div><dt>Status</dt><dd><StatusBadge status={status} /></dd></div><div><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
              {order.savings > 0 && <div className="green"><dt>Product savings</dt><dd>−{money(order.savings)}</dd></div>}
              <div className={order.discount ? 'green' : ''}><dt>Promo discount{order.coupon ? ` (${order.coupon})` : ''}</dt><dd>{order.discount ? `−${money(order.discount)}` : money(0)}</dd></div>
              <div><dt>Shipping ({order.shippingMethod})</dt><dd>{order.shipping ? money(order.shipping) : 'Free'}</dd></div><div className="total"><dt>Total</dt><dd>{money(order.total)}</dd></div></dl>
          </section>
          <section className="card od-card">
            <h2>Payment</h2>
            <p className="od-line"><Icon name="card" size={18} /><span><b>{order.payment.method}</b><small>{order.payment.detail}</small></span></p>
            <p className="od-line"><Icon name="check" size={18} /><span><b>Payment status</b><small>{order.payment.status}</small></span></p>
            {order.payment.status === 'Pending' && status !== 'Cancelled' && <button className="outline wide" onClick={markPaid}>I have sent the transfer</button>}
          </section>
          <section className="card od-card">
            <h2>Delivery address</h2>
            <p className="od-line"><Icon name="pin" size={18} /><span><b>{order.address.name}</b><small>{addressLine(order.address)}</small><small>{order.address.phone}</small></span></p>
            <p className="muted small">Estimated delivery: {etaRange(order)}</p>
          </section>
          <div className="od-actions">
            {status !== 'Cancelled' && <button className="primary wide" onClick={() => go(`/tracking/${order.id}`)}><Icon name="truck" size={18} /> Track Order</button>}
            {status !== 'Cancelled' && status !== 'Delivered' && <div className="two"><RiderActions order={order} status={status} /></div>}
            <button className="outline wide" onClick={() => (user ? setSeller(true) : null)}><Icon name="message" size={17} /> Contact Seller</button>
            <button className="outline wide" onClick={again}><Icon name="refresh" size={17} /> Buy Again</button>
            <button className="outline wide" onClick={() => window.print()}><Icon name="print" size={17} /> Print receipt</button>
            {cancellable && <button className="danger wide" onClick={cancel}>Cancel order</button>}
          </div>
        </aside>
      </div>
      {seller && <ChatModal threadKey={`seller-${order.id}`} title="Contact Seller" subtitle={`Aziz&Rommel Store · Order #${order.id}`} greeting={`Hi! This is Aziz&Rommel Store. How can we help with order #${order.id}?`} reply={sellerReply} quick={['Can I change my address?', 'Return policy?', 'Warranty details?']} onClose={() => setSeller(false)} />}
    </PageShell>
  )
}

const ROUTE: [number, number][] = [[60, 60], [190, 60], [260, 100], [340, 150], [470, 150], [540, 195], [650, 195]]
function pointAt(t: number) {
  const segs = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]))
  let d = t * segs.reduce((a, b) => a + b, 0)
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) { const k = Math.min(1, d / segs[i]); return [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * k, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * k] }
    d -= segs[i]
  }
  return ROUTE[ROUTE.length - 1]
}

export function Tracking({ id }: { id?: string }) {
  const { go, user, guest, now, toast } = useStore()
  const { order, status } = useOrder(id)
  const [val, setVal] = useState('')
  const u = user || guest
  if (!id || !order) {
    const search = () => { const t = val.trim().replace(/^#/, '').toUpperCase(); if (u.orders.some(o => o.id === t)) go(`/tracking/${t}`); else toast('error', 'We could not find that order number in your account.') }
    return (
      <PageShell title="Track your order" eyebrow="ORDER TRACKING">
        {id && !order && <p className="error">Order #{id} was not found in your account.</p>}
        <form className="track-form card" onSubmit={e => { e.preventDefault(); search() }}><label>Order number<input value={val} onChange={e => setVal(e.target.value)} placeholder="e.g. AR-2026-00125" /></label><button className="primary">Track</button></form>
        {u.orders.length ? <div className="orders">{u.orders.map(o => <article className="order-card card slim" key={o.id}><div className="order-head"><div><b>Order #{o.id}</b><small>{fmtDate(o.date)}</small></div><StatusBadge status={orderStatus(o, now)} /></div>{thumbs(o)}<b>{money(o.total)}</b><button className="primary" onClick={() => go(`/tracking/${o.id}`)}>Track Order</button></article>)}</div>
          : <Empty icon="truck" title="No orders to track" text="Place an order to follow your delivery here." action={() => go('/shop')} />}
      </PageShell>
    )
  }
  const idx = stageIndex(order, now)
  const cancelled = status === 'Cancelled'
  const el = now - Date.parse(order.date)
  const prog = idx >= 3 ? 1 : idx === 2 ? 0.15 + 0.75 * ((el - STAGES[2].offset) / (STAGES[3].offset - STAGES[2].offset)) : 0.03 + idx * 0.05
  const [tx, ty] = pointAt(Math.min(1, prog))
  const heading = cancelled ? ['Your order was ', 'cancelled'] : idx === 3 ? ['Your order has been ', 'delivered!'] : idx === 2 ? ['Your order is ', 'on its way!'] : ['Your order is ', 'being prepared!']
  const first = order.items[0]
  return (
    <div className="tracking">
      <div className="breadcrumbs plain"><button onClick={() => go('/orders')}><Icon name="home" size={14} /> My Orders</button> › <b>Order Tracking</b></div>
      <section className="tracking-hero">
        <div><span className="eyebrow">ORDER TRACKING</span><h1>{heading[0]}<em>{heading[1]}</em></h1><p>Order #{order.id}</p></div>
        <img src={`${A}319b8.png`} alt="" />
      </section>
      <div className="tracking-grid">
        <section>
          <div className="delivery-estimate"><Icon name="truck" size={56} /><div><b>{idx === 3 && !cancelled ? 'DELIVERED' : 'ESTIMATED DELIVERY'}</b><strong>{cancelled ? 'Cancelled' : idx === 3 ? 'Done' : order.shippingMethod === 'Express' ? '1 Day' : '2–3 Days'}</strong><span>{cancelled ? `Cancelled ${fmtDateTime(order.cancelledAt!)}` : `Expected arrival: ${etaRange(order)}`}</span></div></div>
          <h2 className="accent">Delivery Progress</h2>
          {cancelled ? <p className="cancelled-note"><Icon name="alert" size={18} /> This order was cancelled, so there is nothing to track.</p> : (
            <div className="timeline">{STAGES.map((s, i) => <div className={i < idx ? 'done' : i === idx && idx === 3 ? 'done' : i === idx ? 'current' : ''} key={s.title}><i>{i < idx || (i === idx && idx === 3) ? '✓' : ''}</i><p><b>{s.title}</b><span>{s.desc}</span></p><small className={i === idx ? 'now' : ''}>{i <= idx ? fmtDateTime(Date.parse(order.date) + s.offset) : 'Pending'}</small></div>)}</div>
          )}
          <p className="muted small">Demo tracking runs on an accelerated schedule so you can watch the status change.</p>
        </section>
        <section className="card map-card">
          <h2 className="accent">Live Delivery Map</h2>
          <div className="map">
            <svg viewBox="0 0 700 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Delivery route map">
              <rect width="700" height="240" fill="#e9eef2" /><rect x="470" y="20" width="190" height="90" rx="12" fill="#d7eadb" /><rect x="20" y="130" width="150" height="80" rx="12" fill="#d7eadb" />
              <g stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round"><path d="M0 120H700M120 0V240M360 0V240M560 0V240M0 215L700 40" /></g>
              <g stroke="#d6dde3" strokeWidth="2" fill="none"><path d="M0 120H700M120 0V240M360 0V240M560 0V240" /></g>
              <polyline points={ROUTE.map(p => p.join(',')).join(' ')} fill="none" stroke="#c9d8fb" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points={ROUTE.map(p => p.join(',')).join(' ')} fill="none" stroke="#0758f6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 0" opacity=".9" />
              <circle cx={ROUTE[0][0]} cy={ROUTE[0][1]} r="9" fill="#0758f6" stroke="#fff" strokeWidth="4" />
              <path d={`M${ROUTE[6][0]} ${ROUTE[6][1] + 2}c-14-18-20-26-20-36a20 20 0 1140 0c0 10-6 18-20 36z`} fill="#ef4444" stroke="#fff" strokeWidth="2" /><circle cx={ROUTE[6][0]} cy={ROUTE[6][1] - 34} r="7" fill="#fff" />
              {!cancelled && <g transform={`translate(${tx - 16} ${ty - 26})`}><rect width="32" height="26" rx="7" fill="#0758f6" stroke="#fff" strokeWidth="3" /><path d="M7 18h18M9 8h9v7M18 11h5l3 3v4" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" /></g>}
            </svg>
            <span className="map-label a"><Icon name="home" size={16} /> <b>Dispatch Center</b><small>Cagayan de Oro City</small></span>
            <span className="map-label b"><b>Delivery Address</b><small>{order.address.barangay}, {order.address.city}</small></span>
          </div>
          <h2>Your Delivery Rider</h2>
          <div className="rider"><img src={`${A}2c8e9.png`} alt="Elmer A. Bonior" /><p><b>Elmer A. Bonior</b><span>Delivery Rider</span><small><Icon name="check" size={13} /> Assigned to your order</small></p>{!cancelled && <div className="rider-actions"><RiderActions order={order} status={status} /></div>}</div>
        </section>
      </div>
      <section className="tracking-order card">
        <img src={A + first.image} alt="" />
        <p><b>{first.name}{order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}</b><small>{first.variation}</small></p>
        <p><small>Quantity</small><b>{order.items.reduce((s, i) => s + i.qty, 0)}</b></p>
        <p><small>Total</small><b>{money(order.total)}</b></p>
        <button className="outline" onClick={() => go(`/orders/${order.id}`)}>View Order Details <Icon name="arrow" size={16} /></button>
      </section>
    </div>
  )
}

export function Confirmation({ id }: { id?: string }) {
  const { go, user, toast } = useStore()
  const order = user?.orders.find(o => o.id === id) || user?.orders[0]
  if (!order) return <PageShell title="Order confirmation"><Empty icon="box" title="No recent order" text="Your completed order will appear here." action={() => go('/shop')} /></PageShell>
  const copy = async () => { try { await navigator.clipboard.writeText(order.id); toast('success', 'Order number copied.') } catch { toast('info', `Order number: ${order.id}`) } }
  return (
    <div className="confirmation">
      <span className="check-circle"><Icon name="check" size={42} /></span>
      <h1>Thank You for Your <em>Purchase!</em></h1>
      <p className="lead">Your order has been placed successfully.</p>
      <div className="order-number"><Icon name="box" size={42} /><span>Order Number<b>#{order.id}</b></span><button className="icon-btn" aria-label="Copy order number" onClick={copy}><Icon name="copy" size={20} /></button></div>
      <div className="confirmation-grid">
        <section className="card"><h2>Order Details</h2>{order.items.map((x, i) => <div className="mini-order" key={i}><img src={A + x.image} alt="" /><p><b>{x.name}</b><small>{x.variation}</small><small>Qty: {x.qty}</small></p><b>{money(x.price * x.qty)}</b></div>)}
          <div className="conf-total"><span>{order.payment.method} · {order.payment.status}</span><b>{money(order.total)}</b></div></section>
        <section className="card delivery-summary"><div><Icon name="truck" size={48} /><b>Estimated Delivery</b><strong>{etaRange(order)}</strong></div><div><Icon name="pin" size={48} /><b>Delivery Address</b><span>{addressLine(order.address)}</span></div></section>
      </div>
      <div className="confirmation-actions"><button className="primary" onClick={() => go(`/tracking/${order.id}`)}><Icon name="truck" size={20} /> Track Your Order <Icon name="arrow" size={18} /></button><button className="outline" onClick={() => go(`/orders/${order.id}`)}>View Order Details</button><button className="outline" onClick={() => go('/shop')}>Continue Shopping</button></div>
    </div>
  )
}
