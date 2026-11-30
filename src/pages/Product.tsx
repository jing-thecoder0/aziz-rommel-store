import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { A, available, discountPct, fmtDate, getProduct, money, products, ratingSummary, seedReviews, unitOldPrice, unitPrice } from '../lib/data'
import { useStore } from '../lib/store'
import { Btn, ChatModal, Empty, Icon, Modal, ProductCard, sellerReply, Stars } from '../components/ui'

export default function ProductPage({ id }: { id: string }) {
  const p = getProduct(id)
  const s = useStore()
  const { go, user, sold, reviews, addToCart, buyNow, toggleWish, toast, confirm, deleteReview, setShopCat, setShopSort, setQuery, params } = s
  const [qty, setQty] = useState(1)
  const [variation, setVariation] = useState(p?.variations[0].name || '')
  const requestedTab = () => {
    const value = params.get('tab')?.toLowerCase()
    return value === 'reviews' ? 'Reviews' : value === 'specifications' ? 'Specifications' : 'Overview'
  }
  const [tab, setTab] = useState(requestedTab)
  const [zoom, setZoom] = useState(false)
  const [seller, setSeller] = useState(false)
  const [filter, setFilter] = useState(0)
  const [show, setShow] = useState(5)
  const [form, setForm] = useState({ rating: 0, title: '', text: '' })
  const [formErr, setFormErr] = useState('')
  const [busy, setBusy] = useState(false)
  const tabsRef = useRef<HTMLElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => { setQty(1); setVariation(p?.variations[0].name || ''); setFilter(0); setShow(5); setTab(requestedTab()) }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (params.get('tab')) {
      setTab(requestedTab())
      setTimeout(() => (params.get('write') ? formRef.current : tabsRef.current)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350)
    }
  }, [params])

  const seed = useMemo(() => (p ? seedReviews(p) : []), [p])
  if (!p) return <Empty title="Product not found" text="This product may have been removed." action={() => go('/shop')} actionLabel="Browse products" />

  const mine = reviews.filter(r => r.productId === p.id)
  const all = [...mine, ...seed].sort((a, b) => +new Date(b.date) - +new Date(a.date))
  const listed = all.filter(r => !filter || r.rating === filter)
  const sum = ratingSummary(p, mine)
  const own = user ? mine.find(r => r.email === user.email) : undefined
  const left = available(p, sold)
  const price = unitPrice(p, variation), old = unitOldPrice(p, variation)
  const purchased = !!user?.orders.some(o => o.items.some(i => i.productId === p.id))
  const related = [...products.filter(x => x.id !== p.id && x.category === p.category), ...products.filter(x => x.id !== p.id && x.category !== p.category)].slice(0, 4)
  const gotoReviews = () => { setTab('Reviews'); setTimeout(() => tabsRef.current?.scrollIntoView({ behavior: 'smooth' }), 50) }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.rating) return setFormErr('Please choose a star rating.')
    setFormErr(''); setBusy(true)
    setTimeout(() => {
      const err = s.addReview({ productId: p.id, rating: form.rating, title: form.title.trim() || (form.rating >= 4 ? 'Great product' : 'My review'), text: form.text, verified: purchased })
      setBusy(false)
      if (err) { setFormErr(err); toast('error', err); return }
      setForm({ rating: 0, title: '', text: '' })
      toast('success', 'Thank you! Your review has been published.')
    }, 600)
  }
  const removeOwn = async () => {
    if (own && (await confirm({ title: 'Delete your review?', message: 'Your review will be removed from this product.', confirmLabel: 'Delete', danger: true }))) { deleteReview(own.id); toast('info', 'Your review was deleted.') }
  }
  const share = async () => {
    try { await navigator.clipboard.writeText(location.href); toast('success', 'Product link copied to clipboard.') } catch { toast('info', 'Copy the link from your browser address bar.') }
  }

  return (
    <div className="detail-wrap">
      <div className="breadcrumbs">
        <button onClick={() => go('/')}>Home</button> › <button onClick={() => { setShopCat(p.category); setShopSort('popular'); setQuery(''); go('/shop') }}>{p.category}</button> › <b>{p.name}</b>
      </div>
      <section className="product-detail">
        <div className="gallery">
          {(p.badge || discountPct(p) >= 8) && <span className="badge">{p.badge || `-${discountPct(p)}%`}</span>}
          <button className="zoom-btn" aria-label="Zoom image" onClick={() => setZoom(true)}><Icon name="zoom" size={20} /></button>
          <img src={A + p.image} alt={p.name} />
        </div>
        <div className="product-info">
          <p className="eyebrow">{p.category}</p>
          <h1>{p.name}</h1>
          <p className="muted">{variation}</p>
          <button className="rating-link" onClick={gotoReviews}><Stars value={sum.avg} size={18} /><span>{sum.avg.toFixed(1)} ({sum.count.toLocaleString()} reviews)</span></button>
          <p className="price hero-price">{money(price)} <del>{money(old)}</del></p>
          <span className="sale">Save {money(old - price)} ({Math.round(((old - price) / old) * 100)}%)</span>
          <p className={`stock ${left === 0 ? 'out' : left <= 5 ? 'low' : 'ok'}`}><i />{left === 0 ? 'Out of stock' : left <= 5 ? `Only ${left} left in stock` : `In stock · ${left} available`}</p>
          <ul className="spec-list">{p.highlights.map(h => <li key={h}>{h}</li>)}</ul>
          <div className="variation"><b>Variation</b><div className="var-chips">{p.variations.map(v => <button key={v.name} className={variation === v.name ? 'active' : ''} aria-pressed={variation === v.name} onClick={() => { setVariation(v.name); setQty(1) }}>{v.name}{v.delta !== 0 && <small>{v.delta > 0 ? '+' : '−'}{money(Math.abs(v.delta)).replace('.00', '')}</small>}</button>)}</div></div>
          <div className="qty-row"><b>Quantity</b>
            <div className="qty"><button aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1}><Icon name="minus" size={16} /></button><span>{qty}</span><button aria-label="Increase quantity" onClick={() => qty < left ? setQty(qty + 1) : toast('error', `Only ${left} available.`)}><Icon name="plus" size={16} /></button></div>
          </div>
          <div className="detail-actions">
            {left > 0 ? <>
              <button className="outline" onClick={() => addToCart(p.id, qty, variation)}><Icon name="cart" size={20} /> Add to Cart</button>
              <button className="primary" onClick={() => buyNow(p.id, qty, variation)}><Icon name="bolt" size={20} /> Buy Now</button>
            </> : <button className="outline span2" onClick={() => toast('success', 'We will notify you when this item is back in stock.')}>Notify me when available</button>}
          </div>
          <div className="detail-links">
            <button onClick={() => toggleWish(p.id)} aria-pressed={!!user?.wishlist.includes(p.id)}><Icon name="heart" size={18} fill={user?.wishlist.includes(p.id) ? 'currentColor' : 'none'} /> {user?.wishlist.includes(p.id) ? 'Saved' : 'Save to wishlist'}</button>
            <button onClick={() => (user ? setSeller(true) : s.needLogin('contact the seller'))}><Icon name="message" size={18} /> Contact Seller</button>
            <button onClick={share}><Icon name="share" size={18} /> Share</button>
          </div>
          <div className="assurance"><span><Icon name="truck" size={18} /> Free shipping over ₱5,000</span><span><Icon name="shield" size={18} /> 1-year warranty</span><span><Icon name="refresh" size={18} /> 7-day returns</span></div>
        </div>
      </section>

      <section className="tabs card" ref={tabsRef}>
        <div className="tab-buttons" role="tablist">{['Overview', 'Specifications', 'Reviews'].map(x => <button role="tab" aria-selected={tab === x} className={tab === x ? 'active' : ''} onClick={() => setTab(x)} key={x}>{x}{x === 'Reviews' ? ` (${sum.count.toLocaleString()})` : ''}</button>)}</div>
        {tab === 'Overview' && <div><h2>Designed to do more</h2><p>{p.description}</p><ul className="spec-list">{p.highlights.map(h => <li key={h}>{h}</li>)}</ul></div>}
        {tab === 'Specifications' && <div className="spec-table">{[['Model', p.name], ['Category', p.category], ['Selected variation', variation], ...p.specs, ['Availability', left ? `${left} units in stock` : 'Out of stock']].map(x => <p key={x[0]}><b>{x[0]}</b><span>{x[1]}</span></p>)}</div>}
        {tab === 'Reviews' && (
          <div className="reviews">
            <div className="review-main">
              <div className="rating-summary">
                <div className="big-score"><b>{sum.avg.toFixed(1)}</b><Stars value={sum.avg} size={18} /><small>Based on {sum.count.toLocaleString()} reviews</small></div>
                <div className="bars">{[5, 4, 3, 2, 1].map(n => <button key={n} className={filter === n ? 'active' : ''} onClick={() => { setFilter(filter === n ? 0 : n); setShow(5) }} aria-label={`Filter ${n} star reviews`}><span>{n} ★</span><i><em style={{ width: `${(sum.dist[n - 1] / sum.count) * 100}%` }} /></i><small>{sum.dist[n - 1].toLocaleString()}</small></button>)}</div>
              </div>
              <div className="filter-row">{[0, 5, 4, 3, 2, 1].map(n => <button key={n} className={filter === n ? 'active' : ''} onClick={() => { setFilter(n); setShow(5) }}>{n === 0 ? 'All' : `${n} star`}</button>)}</div>
              {listed.length === 0 ? <Empty icon="message" title="No reviews for this rating" text="Try another rating filter." action={() => setFilter(0)} actionLabel="Show all reviews" /> : listed.slice(0, show).map(r => (
                <div className="review" key={r.id}><span className="avatar-sm">{r.author.slice(0, 1)}</span><div><div className="review-top"><b>{r.author}</b>{r.verified && <em>✓ Verified purchase</em>}{r.email && r.email === user?.email && <em className="you">You</em>}</div><div className="review-meta"><Stars value={r.rating} /><span>{fmtDate(r.date)}</span></div><h4>{r.title}</h4><p>{r.text}</p></div></div>
              ))}
              {listed.length > show && <button className="outline" onClick={() => setShow(show + 5)}>Show more reviews</button>}
              <p className="muted small">Showing the {all.length} most recent reviews of {sum.count.toLocaleString()} total.</p>
            </div>
            <form ref={formRef} onSubmit={submit} className="review-form card">
              <h3>Write a review</h3>
              {!user ? <><p className="muted">Sign in to share your experience with this product.</p><button type="button" className="primary" onClick={() => s.needLogin('write a review')}>Sign in to review</button></>
                : own ? <><p className="muted">You reviewed this product on {fmtDate(own.date)}. Only one review per product is allowed.</p><div className="review own"><div><Stars value={own.rating} /><h4>{own.title}</h4><p>{own.text}</p></div></div><button type="button" className="outline" onClick={removeOwn}>Delete my review</button></>
                : <>
                  {purchased && <p className="verified-note">✓ Your review will be marked as a verified purchase.</p>}
                  <div className="star-input" role="radiogroup" aria-label="Your rating">{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} role="radio" aria-checked={form.rating === n} className={n <= form.rating ? 'on' : ''} onClick={() => setForm({ ...form, rating: n })} aria-label={`${n} star${n > 1 ? 's' : ''}`}>★</button>)}<span>{form.rating ? ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][form.rating] : 'Select a rating'}</span></div>
                  <label>Review title (optional)<input value={form.title} maxLength={60} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Sum it up in a few words" /></label>
                  <label>Your review<textarea value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} placeholder="What did you like or dislike?" maxLength={600} required /></label>
                  {formErr && <p className="error">{formErr}</p>}
                  <Btn loading={busy}>Submit review</Btn>
                </>}
            </form>
          </div>
        )}
      </section>

      <section className="section related"><div className="section-head"><h2>Related products</h2></div><div className="product-grid four">{related.map(x => <ProductCard key={x.id} p={x} />)}</div></section>

      {zoom && <Modal title={p.name} onClose={() => setZoom(false)} wide><div className="zoom-img"><img src={A + p.image} alt={p.name} /></div></Modal>}
      {seller && <ChatModal threadKey={`seller-${p.id}`} title="Contact Seller" subtitle="Aziz&Rommel Store · usually replies in minutes" greeting={`Hi! Thanks for your interest in the ${p.name}. How can we help?`} reply={sellerReply} quick={['Is it in stock?', 'Is there a warranty?', 'Any discounts?']} onClose={() => setSeller(false)} />}
    </div>
  )
}
