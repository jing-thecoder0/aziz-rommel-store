import { useEffect, useRef, useState } from 'react'
import { A, CATEGORIES, FREE_SHIPPING_MIN, money, products } from '../lib/data'
import { useStore } from '../lib/store'
import { Icon, Logo } from './ui'

export function Header() {
  const { path, go, query, setQuery, user, shopCat, setShopCat, shopSort, setShopSort, confirm, logout, toast } = useStore()
  const [menu, setMenu] = useState(false)
  const [cats, setCats] = useState(false)
  const [focus, setFocus] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const catBox = useRef<HTMLDivElement>(null)

  useEffect(() => { setMenu(false); setCats(false); setFocus(false) }, [path])
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setFocus(false)
      if (catBox.current && !catBox.current.contains(e.target as Node)) setCats(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  useEffect(() => {
    if (!menu) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [menu])

  const cartCount = user?.cart.reduce((s, x) => s + x.qty, 0) || 0
  const wish = user?.wishlist.length || 0
  const unread = user?.notifications.filter(n => !n.read).length || 0
  const deals = path === '/shop' && shopSort === 'discount'
  const goCat = (c: string) => { setShopCat(c); setShopSort('popular'); setQuery(''); go('/shop') }
  const goDeals = () => { setShopCat('All'); setShopSort('discount'); setQuery(''); go('/shop') }
  const goShop = () => { setShopCat('All'); setShopSort('popular'); go('/shop') }
  const matches = query.trim() ? products.filter(p => p.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 5) : []
  const doLogout = async () => {
    if (await confirm({ title: 'Log out?', message: 'You will need to sign in again to access your cart, wishlist and orders.', confirmLabel: 'Log out' })) {
      logout(); toast('success', 'You have been logged out.'); go('/')
    }
  }
  const NavLinks = () => (
    <>
      <button className={path === '/' ? 'active' : ''} onClick={() => go('/')}>Home</button>
      <button className={path === '/shop' && !deals ? 'active' : ''} onClick={goShop}>Shop</button>
      <div className="nav-drop" ref={catBox}>
        <button className={cats ? 'active' : ''} aria-expanded={cats} onClick={() => setCats(!cats)}>Categories <Icon name="down" size={14} /></button>
        {cats && <div className="drop-menu">{CATEGORIES.map(c => <button key={c} onClick={() => goCat(c)}>{c}</button>)}<button className="all" onClick={() => goCat('All')}>View all products</button></div>}
      </div>
      <button className={deals ? 'active' : ''} onClick={goDeals}>Deals</button>
      <button className={path === '/about' ? 'active' : ''} onClick={() => go('/about')}>About</button>
      <button className={path === '/support' ? 'active' : ''} onClick={() => go('/support')}>Support</button>
    </>
  )
  return (
    <>
      <div className="topbar"><span><Icon name="truck" size={15} /> Free delivery on orders over {money(FREE_SHIPPING_MIN).replace('.00', '')}</span><span className="topbar-links"><button onClick={() => go('/tracking')}>Track Order</button><button onClick={() => go('/support')}>Help</button></span></div>
      <header>
        <button className="icon-btn menu-btn" aria-label="Open menu" onClick={() => setMenu(true)}><Icon name="menu" /></button>
        <Logo onClick={() => go('/')} />
        <nav aria-label="Main navigation"><NavLinks /></nav>
        <div className="header-actions">
          <div className="search-wrap" ref={box}>
            <form className="search" role="search" onSubmit={e => { e.preventDefault(); setFocus(false); setShopCat('All'); go('/shop') }}>
              <button type="submit" aria-label="Search"><Icon name="search" size={18} /></button>
              <input value={query} onFocus={() => setFocus(true)} onChange={e => { setQuery(e.target.value); setFocus(true) }} placeholder="Search for products..." aria-label="Search products" />
              {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><Icon name="x" size={15} /></button>}
            </form>
            {focus && query.trim() && (
              <div className="suggest">
                {matches.map(p => <button key={p.id} onClick={() => { setFocus(false); go(`/product/${p.id}`) }}><img src={A + p.image} alt="" /><span>{p.name}<small>{p.category}</small></span><b>{money(p.price)}</b></button>)}
                {!matches.length && <p>No products match “{query}”.</p>}
                {matches.length > 0 && <button className="all" onClick={() => { setFocus(false); go('/shop') }}>See all results</button>}
              </div>
            )}
          </div>
          <button className="icon-btn" aria-label={user ? 'My account' : 'Sign in'} title={user ? user.name : 'Sign in'} onClick={() => go(user ? '/account' : '/login')}><Icon name="user" /></button>
          <button className="icon-btn counted bell" aria-label="Notifications" onClick={() => go('/account/notifications')}><Icon name="bell" />{unread > 0 && <i>{unread}</i>}</button>
          <button className="icon-btn counted" aria-label="Wishlist" onClick={() => go('/wishlist')}><Icon name="heart" />{wish > 0 && <i>{wish}</i>}</button>
          <button className="icon-btn counted" aria-label="Cart" onClick={() => go('/cart')}><Icon name="cart" />{cartCount > 0 && <i>{cartCount}</i>}</button>
        </div>
      </header>
      {menu && (
        <div className="drawer-overlay" onMouseDown={e => e.target === e.currentTarget && setMenu(false)}>
          <aside className="drawer" aria-label="Menu">
            <div className="drawer-head"><Logo onClick={() => go('/')} /><button className="icon-btn" aria-label="Close menu" onClick={() => setMenu(false)}><Icon name="x" /></button></div>
            <div className="drawer-links">
              <button onClick={() => go('/')}>Home</button><button onClick={goShop}>Shop</button><button onClick={goDeals}>Deals</button>
              <p>Categories</p>{CATEGORIES.map(c => <button className="sub" key={c} onClick={() => goCat(c)}>{c}</button>)}
              <p>Account</p>
              {user ? <>
                <button onClick={() => go('/account')}>My Account</button><button onClick={() => go('/orders')}>My Orders</button><button onClick={() => go('/wishlist')}>Wishlist ({wish})</button><button onClick={() => go('/cart')}>Cart ({cartCount})</button><button onClick={doLogout}>Log out</button>
              </> : <><button onClick={() => go('/login')}>Sign in</button><button onClick={() => go('/register')}>Create an account</button></>}
              <p>More</p><button onClick={() => go('/tracking')}>Track Order</button><button onClick={() => go('/about')}>About Us</button><button onClick={() => go('/support')}>Support</button>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}

export function Footer() {
  const { go, user, setShopCat, setShopSort } = useStore()
  const shop = (c: string) => { setShopCat(c); setShopSort('popular'); go('/shop') }
  return (
    <footer>
      <div className="foot-top">
        <div className="foot-brand"><Logo onClick={() => go('/')} /><p>Great tech. Better prices. Delivered across the Philippines.</p></div>
        <div className="foot-cols">
          <div><h4>Shop</h4><button onClick={() => shop('All')}>All Products</button><button onClick={() => shop('Smartphones')}>Smartphones</button><button onClick={() => shop('Laptops')}>Laptops</button><button onClick={() => shop('Audio')}>Audio</button></div>
          <div><h4>Help</h4><button onClick={() => go('/info/shipping')}>Shipping & Returns</button><button onClick={() => go('/info/help')}>Help Center</button><button onClick={() => go('/tracking')}>Track Order</button><button onClick={() => go('/support')}>Contact Us</button></div>
          <div><h4>Company</h4><button onClick={() => go('/about')}>About Us</button><button onClick={() => go('/info/privacy')}>Privacy Policy</button><button onClick={() => go('/info/terms')}>Terms & Conditions</button><button onClick={() => go(user ? '/account' : '/register')}>{user ? 'My Account' : 'Create an account'}</button></div>
        </div>
      </div>
      <div className="foot-bottom"><span>© {new Date().getFullYear()} Aziz&Rommel Store. All rights reserved.</span><span><Icon name="lock" size={13} /> Secure payments · GCash · Maya · COD · Visa · Mastercard · Bank Transfer</span></div>
    </footer>
  )
}
