import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react'
import { A, Address, addressLine, available, cardBrand, expiryValid, formatCard, formatExpiry, getProduct, isPhone, luhn, money, Order, PAYMENT_METHODS, priceLines, REGIONS, SHIPPING_OPTIONS, unitOldPrice, unitPrice } from '../lib/data'
import { useStore } from '../lib/store'
import { Btn, Empty, Icon, Modal, Spinner } from '../components/ui'
import { Summary } from './CartWishlist'

const BANK = { bank: 'BDO Unibank', name: 'Aziz & Rommel Store Inc.', number: '0012 3456 7890' }
type Errors = Record<string, string>
const Field = ({ label, err, children }: { label: string; err?: string; children: ReactNode }) => <label className={err ? 'invalid' : ''}>{label}{children}{err && <small className="field-err">{err}</small>}</label>

function PaymentDialog({ method, amount, detail, onSuccess, onCancel }: { method: string; amount: number; detail: string; onSuccess: () => void; onCancel: () => void }) {
  const wallet = method === 'GCash' || method === 'Maya'
  const [stage, setStage] = useState<'processing' | 'approve' | 'success' | 'failed'>('processing')
  const [attempt, setAttempt] = useState(0)
  const decline = /Card/.test(method) && detail.includes('0002')
  useEffect(() => {
    if (stage !== 'processing') return
    const t = setTimeout(() => setStage(decline ? 'failed' : wallet ? 'approve' : 'success'), 1500)
    return () => clearTimeout(t)
  }, [stage, attempt]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (stage !== 'success') return
    const t = setTimeout(onSuccess, 1100)
    return () => clearTimeout(t)
  }, [stage]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Modal title={`${method} payment`} onClose={() => stage !== 'success' && onCancel()}>
      <div className="pay-dialog">
        {stage === 'processing' && <><Spinner size={42} /><h3>{method === 'COD' || method === 'Bank Transfer' ? 'Placing your order…' : `Connecting to ${method}…`}</h3><p>Please do not close this window.</p></>}
        {stage === 'approve' && <><span className={`pay-logo ${method.toLowerCase()}`}>{method}</span><h3>Approve {money(amount)}</h3><p>{detail}. Open your {method} app to approve this simulated payment.</p><div className="modal-actions"><button className="outline" onClick={() => setStage('failed')}>Decline</button><button className="primary" onClick={() => setStage('success')}>Approve payment</button></div></>}
        {stage === 'success' && <><span className="check-circle sm"><Icon name="check" size={30} /></span><h3>{method === 'COD' ? 'Order placed' : method === 'Bank Transfer' ? 'Order placed' : 'Payment successful'}</h3><p>Redirecting to your confirmation…</p></>}
        {stage === 'failed' && <><span className="check-circle sm bad"><Icon name="x" size={30} /></span><h3>Payment {decline ? 'declined' : 'cancelled'}</h3><p>{decline ? 'The card was declined by the issuing bank (demo). Please use a different card.' : 'The payment was not approved. You have not been charged.'}</p><div className="modal-actions"><button className="outline" onClick={onCancel}>Change payment method</button>{!decline && <button className="primary" onClick={() => { setStage('processing'); setAttempt(attempt + 1) }}>Try again</button>}</div></>}
        <small className="fine">Simulated payment — no real money is moved.</small>
      </div>
    </Modal>
  )
}

export default function Checkout() {
  const { user, guest, go, buyNowItem, clearBuyNow, sold, toast, placeOrder, nextOrderId } = useStore()
  const u = user || guest
  const saved = u.addresses
  const [addrId, setAddrId] = useState(saved[0]?.id || 'new')
  const [f, setF] = useState({ label: 'Home', name: u.name === 'Guest' ? '' : u.name, phone: u.phone, region: 'NCR (Metro Manila)', province: '', city: '', barangay: '', street: '', postal: '' })
  const [saveAddr, setSaveAddr] = useState(true)
  const [ship, setShip] = useState('Standard')
  const [method, setMethod] = useState<string>('GCash')
  const [wallet, setWallet] = useState(u.phone)
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' })
  const [bankOk, setBankOk] = useState(false)
  const [errs, setErrs] = useState<Errors>({})
  const [paying, setPaying] = useState<null | { address: Address; detail: string }>(null)
  const [busy, setBusy] = useState(false)
  const [ref] = useState(() => `AR-REF-${Math.floor(10000 + Math.random() * 89999)}`)
  const formRef = useRef<HTMLFormElement>(null)

  const cartLines = buyNowItem ? [buyNowItem] : u.cart
  const items = cartLines.map(c => ({ c, p: getProduct(c.id)! })).filter(x => x.p)
  const priced = items.map(({ c, p }) => ({ price: unitPrice(p, c.variation), oldPrice: unitOldPrice(p, c.variation), qty: c.qty }))
  const totals = priceLines(priced, ship, u.coupon)
  const set = (k: string) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const brand = cardBrand(card.number)

  if (!items.length) return <div className="page-shell"><Empty icon="cart" title="Nothing to check out" text="Your cart is empty. Add a product to continue." action={() => go('/shop')} /></div>

  const validate = () => {
    const e: Errors = {}
    if (addrId === 'new') {
      if (f.name.trim().length < 2) e.name = 'Enter the recipient’s full name.'
      if (!isPhone(f.phone)) e.phone = 'Enter a valid PH mobile number (09XX XXX XXXX).'
      if (!f.province.trim()) e.province = 'Enter your province.'
      if (!f.city.trim()) e.city = 'Enter your city or municipality.'
      if (!f.barangay.trim()) e.barangay = 'Enter your barangay.'
      if (!f.street.trim()) e.street = 'Enter house no., street or unit.'
      if (!/^\d{4}$/.test(f.postal)) e.postal = 'Postal code must be 4 digits.'
    }
    if (method === 'GCash' || method === 'Maya') if (!isPhone(wallet)) e.wallet = `Enter your ${method} mobile number (09XX XXX XXXX).`
    if (/Card/.test(method)) {
      if (!/^[A-Za-z][A-Za-z .'-]{1,}$/.test(card.name.trim())) e.cardName = 'Enter the name printed on the card.'
      if (!luhn(card.number)) e.cardNumber = 'Enter a valid card number.'
      if (!expiryValid(card.expiry)) e.expiry = 'Use a valid future date (MM/YY).'
      if (!new RegExp(`^\\d{${brand === 'Amex' ? 4 : 3}}$`).test(card.cvv)) e.cvv = `CVV must be ${brand === 'Amex' ? 4 : 3} digits.`
    }
    if (method === 'Bank Transfer' && !bankOk) e.bank = 'Please confirm that you will complete the transfer.'
    for (const { c, p } of items) if (c.qty > available(p, sold)) e.stock = `${p.name} only has ${available(p, sold)} unit(s) left. Update your cart.`
    return e
  }

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrs(e)
    if (Object.keys(e).length) {
      toast('error', e.stock || 'Please fix the highlighted fields.')
      setTimeout(() => formRef.current?.querySelector('.invalid, .error')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
      return
    }
    const address: Address = addrId === 'new'
      ? { id: `addr-${Date.now()}`, label: f.label, name: f.name.trim(), phone: f.phone.replace(/\s/g, ''), region: f.region, province: f.province.trim(), city: f.city.trim(), barangay: f.barangay.trim(), street: f.street.trim(), postal: f.postal }
      : saved.find(a => a.id === addrId)!
    const detail = method === 'GCash' || method === 'Maya' ? `${method} account ${wallet.replace(/\s/g, '').replace(/^(\d{4})\d{4}/, '$1 ••• ')}`
      : /Card/.test(method) ? `${brand || 'Card'} •••• ${card.number.replace(/\D/g, '').slice(-4)}`
      : method === 'Bank Transfer' ? `${BANK.bank} · Ref ${ref}` : 'Pay upon delivery'
    setBusy(true)
    setTimeout(() => { setBusy(false); setPaying({ address, detail }) }, 400)
  }

  const complete = () => {
    if (!paying) return
    const order: Order = {
      id: nextOrderId(), date: new Date().toISOString(),
      items: items.map(({ c, p }) => ({ productId: p.id, name: p.name, image: p.image, variation: c.variation, qty: c.qty, price: unitPrice(p, c.variation), oldPrice: unitOldPrice(p, c.variation) })),
      subtotal: totals.subtotal, savings: totals.savings, discount: totals.discount, coupon: totals.discount || u.coupon === 'FREESHIP' ? u.coupon : undefined,
      shipping: totals.shipping, shippingMethod: ship, total: totals.total,
      payment: { method, detail: paying.detail, status: method === 'COD' ? 'Pay on delivery' : method === 'Bank Transfer' ? 'Pending' : 'Paid' },
      address: paying.address,
    }
    placeOrder(order, addrId === 'new' && saveAddr)
    setPaying(null)
    toast('success', `Order #${order.id} placed successfully!`)
    go(`/confirmation/${order.id}`)
  }

  const cancelPay = () => { setPaying(null); toast('info', 'Payment was not completed. You can choose another method.') }

  return (
    <div className="checkout">
      <div className="progress" aria-label="Checkout progress"><span className="done"><Icon name="check" size={16} /></span><i className="done" /><span className="now">2</span><i /><span>3</span></div>
      <div className="progress-labels"><span>Cart</span><b>Payment</b><span>Confirmation</span></div>
      <h1>Secure Checkout</h1>
      <form onSubmit={submit} ref={formRef} noValidate>
        <div className="checkout-main">
          <div>
            <section className="card form-card">
              <h2>Delivery address</h2>
              {saved.map(a => (
                <label className={`option addr ${addrId === a.id ? 'selected' : ''}`} key={a.id}>
                  <input type="radio" name="addr" checked={addrId === a.id} onChange={() => setAddrId(a.id)} />
                  <span><b>{a.label} · {a.name}</b><small>{addressLine(a)}</small><small>{a.phone}</small></span>
                </label>
              ))}
              {saved.length > 0 && <label className={`option ${addrId === 'new' ? 'selected' : ''}`}><input type="radio" name="addr" checked={addrId === 'new'} onChange={() => setAddrId('new')} /><b>Use a new address</b></label>}
              {addrId === 'new' && (
                <div className="form-grid">
                  <Field label="Full name" err={errs.name}><input value={f.name} onChange={set('name')} autoComplete="name" /></Field>
                  <Field label="Contact number" err={errs.phone}><input value={f.phone} onChange={set('phone')} inputMode="tel" placeholder="09XX XXX XXXX" autoComplete="tel" /></Field>
                  <Field label="Region"><select value={f.region} onChange={set('region')}>{REGIONS.map(r => <option key={r}>{r}</option>)}</select></Field>
                  <Field label="Province" err={errs.province}><input value={f.province} onChange={set('province')} placeholder="e.g. Misamis Oriental" /></Field>
                  <Field label="City / Municipality" err={errs.city}><input value={f.city} onChange={set('city')} placeholder="e.g. Cagayan de Oro City" /></Field>
                  <Field label="Barangay" err={errs.barangay}><input value={f.barangay} onChange={set('barangay')} placeholder="e.g. Nazareth" /></Field>
                  <Field label="House no., street, unit" err={errs.street}><input value={f.street} onChange={set('street')} placeholder="e.g. Purok 3, Rizal St." /></Field>
                  <Field label="Postal code" err={errs.postal}><input value={f.postal} onChange={set('postal')} inputMode="numeric" maxLength={4} placeholder="9000" /></Field>
                  <Field label="Address label"><select value={f.label} onChange={set('label')}><option>Home</option><option>Work</option><option>Other</option></select></Field>
                  <label className="check save-addr"><input type="checkbox" checked={saveAddr} onChange={e => setSaveAddr(e.target.checked)} /> Save this address to my account</label>
                </div>
              )}
            </section>
            <section className="card form-card">
              <h2>Shipping option</h2>
              {SHIPPING_OPTIONS.map(o => {
                const fee = o.id === 'Standard' && (totals.subtotal >= 5000 || u.coupon === 'FREESHIP') ? 0 : o.fee
                return <label className={`option ${ship === o.id ? 'selected' : ''}`} key={o.id}><input type="radio" name="ship" checked={ship === o.id} onChange={() => setShip(o.id)} /><span><b>{o.label}</b><small>{o.eta}</small></span><b>{fee ? money(fee) : 'Free'}</b></label>
              })}
            </section>
            <section className="card form-card">
              <h2>Payment method</h2>
              <div className="pay-grid">
                {PAYMENT_METHODS.map(m => (
                  <label className={`option pay ${method === m.id ? 'selected' : ''}`} key={m.id}>
                    <input type="radio" name="pay" checked={method === m.id} onChange={() => { setMethod(m.id); setErrs({}) }} />
                    <span className="pay-icon" style={{ background: m.id === 'GCash' || m.id === 'Maya' ? m.color : undefined }}><Icon name={m.icon} size={20} /></span>
                    <span><b>{m.label}</b><small>{m.desc}</small></span>
                    {method === m.id && <i className="pay-check"><Icon name="check" size={14} /></i>}
                  </label>
                ))}
              </div>
              {(method === 'GCash' || method === 'Maya') && <div className="pay-panel"><Field label={`${method} mobile number`} err={errs.wallet}><input value={wallet} onChange={e => setWallet(e.target.value)} inputMode="tel" placeholder="09XX XXX XXXX" /></Field><p className="demo-note">You will approve the payment in a simulated {method} window.</p></div>}
              {method === 'COD' && <div className="pay-panel"><p className="demo-note">Pay in cash when your parcel arrives. Please prepare the exact amount of <b>{money(totals.total)}</b>.</p></div>}
              {method === 'Bank Transfer' && (
                <div className="pay-panel">
                  <dl className="bank"><div><dt>Bank</dt><dd>{BANK.bank}</dd></div><div><dt>Account name</dt><dd>{BANK.name}</dd></div><div><dt>Account number</dt><dd>{BANK.number}</dd></div><div><dt>Reference</dt><dd>{ref}</dd></div><div><dt>Amount</dt><dd>{money(totals.total)}</dd></div></dl>
                  <label className={`check ${errs.bank ? 'invalid' : ''}`}><input type="checkbox" checked={bankOk} onChange={e => setBankOk(e.target.checked)} /> I will transfer this amount within 24 hours using the reference above.</label>
                  {errs.bank && <small className="field-err">{errs.bank}</small>}
                </div>
              )}
              {/Card/.test(method) && (
                <div className="pay-panel">
                  <div className="form-grid">
                    <Field label="Cardholder name" err={errs.cardName}><input value={card.name} onChange={e => setCard({ ...card, name: e.target.value })} autoComplete="cc-name" placeholder="Name on card" /></Field>
                    <Field label={`Card number${brand ? ` · ${brand}` : ''}`} err={errs.cardNumber}><input value={card.number} onChange={e => setCard({ ...card, number: formatCard(e.target.value) })} inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" /></Field>
                    <Field label="Expiration date" err={errs.expiry}><input value={card.expiry} onChange={e => setCard({ ...card, expiry: formatExpiry(e.target.value) })} inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" maxLength={5} /></Field>
                    <Field label="CVV" err={errs.cvv}><input value={card.cvv} onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} inputMode="numeric" autoComplete="cc-csc" placeholder={brand === 'Amex' ? '4 digits' : '3 digits'} type="password" /></Field>
                  </div>
                  <p className="demo-note">Demo only: use 4242 4242 4242 4242 for success or 4000 0000 0000 0002 to simulate a decline. Card details are never stored.</p>
                </div>
              )}
            </section>
          </div>
          <aside className="checkout-side">
            <section className="card form-card">
              <h2>Order items ({totals.count})</h2>
              {items.map(({ c, p }) => <div className="mini-order" key={`${c.id}-${c.variation}`}><img src={A + p.image} alt="" /><p><b>{p.name}</b><small>{c.variation} · Qty {c.qty}</small></p><b>{money(unitPrice(p, c.variation) * c.qty)}</b></div>)}
              <button type="button" className="text-button" onClick={() => { clearBuyNow(); go('/cart') }}>Edit cart</button>
            </section>
            <Summary lines={priced} shipping={ship} coupon={u.coupon} title="Payment Summary">
              <p className="paying-with"><span>Pay with</span><b>{method}</b></p>
              {errs.stock && <p className="error small">{errs.stock}</p>}
              <Btn className="primary wide" loading={busy}><Icon name="lock" size={16} /> Place Order · {money(totals.total)}</Btn>
              <small className="fine">Simulated payment only. By placing your order you agree to our Terms.</small>
            </Summary>
          </aside>
        </div>
      </form>
      {paying && <PaymentDialog method={method} amount={totals.total} detail={paying.detail} onSuccess={complete} onCancel={cancelPay} />}
    </div>
  )
}
