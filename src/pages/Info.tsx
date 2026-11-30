import { FormEvent, useState } from 'react'
import { A } from '../lib/data'
import { useStore } from '../lib/store'
import { Benefits, Btn, Empty, Icon, PageShell } from '../components/ui'

const CREATORS = [
  ['RJ Angelo A. Diaz', 'Project Lead & UI/UX Designer', 'b52d4.png', 'Oversees the overall design, user experience, and project direction of the store.', 'rjangelo2007@gmail.com'],
  ['Aziz F. Valera', 'Frontend Developer', '52787.png', 'Builds and maintains the website interface, ensuring a fast and seamless shopping experience.', 'azizvalera10@gmail.com'],
  ['Rommel P. Germo', 'Backend Developer', '3a211.png', 'Manages the website’s functionality, database, and security for a reliable and safe platform.', 'germorommel13@gmail.com'],
]

export function About() {
  const { go } = useStore()
  return (
    <div className="about">
      <section className="about-hero"><div><span className="eyebrow">ABOUT US</span><h1>The People Behind<br /><em>Aziz&Rommel Store</em></h1><p>Meet the team who conceptualized, designed, and developed the store.</p></div><img src={`${A}319b8.png`} alt="" /></section>
      <div className="about-grid">
        <section><h2>Meet the Creators</h2>
          <div className="team">{CREATORS.map(c => <article key={c[0]}><img src={A + c[2]} alt={c[0]} /><h3>{c[0]}</h3><b>{c[1]}</b><p>{c[3]}</p><a href={`mailto:${c[4]}`}><Icon name="mail" size={14} /> {c[4]}</a><small><Icon name="pin" size={14} /> Philippines</small></article>)}</div></section>
        <section className="about-copy"><h2>About Aziz&Rommel Store</h2><p>Aziz&Rommel Store is an online shop dedicated to offering the latest and most reliable gadgets, electronics, and accessories at competitive prices. It was conceptualized and developed by a team of passionate creators who aim to make tech shopping simple, secure, and enjoyable for everyone.</p>
          <div className="values">{[['target', 'Our Mission', 'To make the latest technology accessible, affordable, and reliable for everyone.'], ['eye', 'Our Vision', 'To be a trusted online tech store recognized for quality, innovation, and customer satisfaction.'], ['award', 'Our Values', 'Customer first · Authenticity · Reliability · Innovation · Accessibility']].map(x => <div key={x[1]}><Icon name={x[0] === 'target' ? 'tag' : x[0]} /><h3>{x[1]}</h3><p>{x[2]}</p></div>)}</div>
          <div className="about-cta"><button className="primary" onClick={() => go('/shop')}>Start shopping</button><button className="outline" onClick={() => go('/support')}>Contact us</button></div></section>
      </div>
      <Benefits />
    </div>
  )
}

const FAQ: [string, string][] = [
  ['How long does delivery take?', 'Standard delivery takes 2–3 business days and Express delivery arrives the next business day anywhere in our service area.'],
  ['Is shipping free?', 'Standard shipping is free for orders of ₱5,000 and above, or with the FREESHIP promo code. Otherwise it is ₱150. Express shipping is ₱350.'],
  ['What payment methods do you accept?', 'GCash, Maya, credit and debit cards, bank transfer and cash on delivery. All payments in this demo are simulated.'],
  ['Can I return an item?', 'Yes. Unopened items can be returned within 7 days of delivery. Defective items are covered by our 1-year official warranty.'],
  ['How do I track my order?', 'Open My Orders and choose Track Order, or use the Track Order link in the top bar and enter your order number.'],
]
export function Support() {
  const { go, user, toast } = useStore()
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', topic: 'Order', message: '' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [open, setOpen] = useState(0)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!f.name.trim() || !/^\S+@\S+$/.test(f.email) || f.message.trim().length < 10) return setErr('Please enter your name, an email-like address, and a message of at least 10 characters.')
    setErr(''); setBusy(true)
    setTimeout(() => {
      const all = JSON.parse(localStorage.getItem('aziz-support') || '[]')
      localStorage.setItem('aziz-support', JSON.stringify([{ ...f, date: new Date().toISOString() }, ...all]))
      setBusy(false); setF({ ...f, message: '' }); toast('success', 'Message sent! Our team will reply within 24 hours (demo).')
    }, 700)
  }
  return (
    <PageShell title="How can we help?" eyebrow="SUPPORT">
      <div className="support-links">{[['truck', 'Track an order', '/tracking'], ['box', 'My orders', '/orders'], ['refresh', 'Shipping & returns', '/info/shipping'], ['headset', 'Help center', '/info/help']].map(x => <button className="card" key={x[1]} onClick={() => go(x[2])}><Icon name={x[0]} size={26} /><b>{x[1]}</b><Icon name="right" size={16} /></button>)}</div>
      <div className="support-grid">
        <section className="card form-card"><h2>Frequently asked questions</h2>{FAQ.map((q, i) => <div className={`faq ${open === i ? 'open' : ''}`} key={q[0]}><button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{q[0]}<Icon name="down" size={18} /></button>{open === i && <p>{q[1]}</p>}</div>)}</section>
        <form className="card form-card" onSubmit={submit} noValidate><h2>Send us a message</h2>
          <div className="form-grid one"><label>Your name<input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label><label>Email address<input value={f.email} onChange={e => setF({ ...f, email: e.target.value })} inputMode="email" /></label><label>Topic<select value={f.topic} onChange={e => setF({ ...f, topic: e.target.value })}><option>Order</option><option>Payment</option><option>Returns & refunds</option><option>Product question</option><option>Other</option></select></label><label>Message<textarea value={f.message} onChange={e => setF({ ...f, message: e.target.value })} placeholder="How can we help?" /></label></div>
          {err && <p className="error">{err}</p>}<Btn loading={busy}>Send message</Btn></form>
      </div>
    </PageShell>
  )
}

const DOCS: Record<string, { title: string; blocks: [string, string][] }> = {
  shipping: { title: 'Shipping & Returns', blocks: [['Delivery', 'Standard delivery (2–3 business days) costs ₱150 and is free over ₱5,000. Express delivery (next business day) costs ₱350.'], ['Order tracking', 'Every order includes live tracking and a dedicated rider you can message or call from the tracking page.'], ['Returns', 'Unopened items in original packaging can be returned within 7 days of delivery. Contact support with your order number to start a return.'], ['Refunds', 'Approved refunds are returned to the original payment method within 3–5 business days.'], ['Warranty', 'All products include a 1-year official manufacturer warranty.']] },
  help: { title: 'Help Center', blocks: [['Creating an account', 'Register with any email-like address and password. No email verification is required in this demo.'], ['Placing an order', 'Add products to your cart, open checkout, enter your Philippine delivery address and choose a payment method.'], ['Managing orders', 'Visit My Orders to view order details, track delivery, message your rider or cancel an order that has not shipped.'], ['Reviews', 'Open any product, choose Reviews and write one review per product. Filter reviews by star rating.'], ['Still need help?', 'Visit the Support page to send us a message.']] },
  privacy: { title: 'Privacy Policy', blocks: [['Demo data only', 'This is a demonstration store. Accounts, carts, wishlists, reviews and orders are saved only in your browser’s local storage.'], ['No real payments', 'No payment is processed and card details are never stored or transmitted.'], ['Your control', 'You can clear all demo data by clearing this site’s storage in your browser settings.']] },
  terms: { title: 'Terms & Conditions', blocks: [['Use of the site', 'This website is a demonstration. Orders are simulated and no goods are shipped.'], ['Accounts', 'Demo accounts accept any email-like text and password and are stored locally on your device.'], ['Prices & stock', 'Prices are shown in Philippine pesos. Stock levels are simulated and update as you place orders.'], ['Reviews', 'Please keep reviews honest and respectful. One review per product per account.']] },
}
export function Info({ slug }: { slug: string }) {
  const { go } = useStore()
  const d = DOCS[slug]
  if (!d) return <NotFound />
  return (
    <PageShell title={d.title} eyebrow="INFORMATION">
      <div className="doc card">{d.blocks.map(b => <div key={b[0]}><h3>{b[0]}</h3><p>{b[1]}</p></div>)}<div className="doc-actions"><button className="primary" onClick={() => go('/support')}>Contact support</button><button className="outline" onClick={() => go('/')}>Back to home</button></div></div>
    </PageShell>
  )
}

export function NotFound() {
  const { go } = useStore()
  return <PageShell title="Page not found"><Empty icon="search" title="We couldn't find that page" text="The page you are looking for doesn't exist or has moved." action={() => go('/')} actionLabel="Back to home" /></PageShell>
}
