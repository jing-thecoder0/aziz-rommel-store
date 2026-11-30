import { useEffect, useState } from 'react'
import { StoreProvider, useStore } from './lib/store'
import { Footer, Header } from './components/Layout'
import { ConfirmDialog, Skeleton, Toasts } from './components/ui'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductPage from './pages/Product'
import { Cart, Wishlist } from './pages/CartWishlist'
import Checkout from './pages/Checkout'
import { Confirmation, OrderDetails, Orders, Tracking } from './pages/Orders'
import Account from './pages/Account'
import Auth from './pages/Auth'
import { About, Info, NotFound, Support } from './pages/Info'

const PROTECTED = ['tracking', 'cart', 'wishlist', 'checkout', 'confirmation', 'orders', 'account']
const AUTH = ['login', 'register', 'reset']
const TITLES: Record<string, string> = { '': 'Home', shop: 'Shop', cart: 'Cart', wishlist: 'Wishlist', checkout: 'Checkout', orders: 'Orders', tracking: 'Order Tracking', account: 'My Account', about: 'About Us', support: 'Support', login: 'Sign in', register: 'Create account', reset: 'Reset password', confirmation: 'Order Confirmed', product: 'Product', info: 'Information' }

function Shell() {
  const { path, segs, user, go, needLogin } = useStore()
  const [loading, setLoading] = useState(true)
  const page = segs[0] || ''

  useEffect(() => {
    setLoading(true)
    scrollTo({ top: 0 })
    document.title = `${TITLES[page] || 'Aziz&Rommel'} · Aziz&Rommel Store`
    const t = setTimeout(() => setLoading(false), 260)
    return () => clearTimeout(t)
  }, [path, page])

  useEffect(() => {
    const cur = (location.hash.replace(/^#/, '').split('?')[0] || '/').split('/').filter(Boolean)[0] || ''
    if (!user && PROTECTED.includes(cur)) needLogin('view this page')
    if (user && AUTH.includes(cur)) go('/account')
  }, [user, path]) // eslint-disable-line react-hooks/exhaustive-deps

  if (AUTH.includes(page)) return <><Auth key={page} mode={page as 'login' | 'register' | 'reset'} /><Toasts /><ConfirmDialog /></>
  if (!user && PROTECTED.includes(page)) return <><Header /><Skeleton /><Toasts /></>

  let view
  switch (page) {
    case '': view = <Home />; break
    case 'shop': view = <Shop />; break
    case 'product': view = <ProductPage key={segs[1]} id={segs[1] || ''} />; break
    case 'cart': view = <Cart />; break
    case 'wishlist': view = <Wishlist />; break
    case 'checkout': view = <Checkout />; break
    case 'confirmation': view = <Confirmation id={segs[1]} />; break
    case 'orders': view = segs[1] ? <OrderDetails id={segs[1]} /> : <Orders />; break
    case 'tracking': view = <Tracking id={segs[1]} />; break
    case 'account': view = <Account tab={segs[1] || 'profile'} />; break
    case 'about': view = <About />; break
    case 'support': view = <Support />; break
    case 'info': view = <Info slug={segs[1] || ''} />; break
    default: view = <NotFound />
  }
  return (
    <div className="app">
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <Header />
      {loading && <div className="route-bar" aria-hidden="true" />}
      <main id="main" tabIndex={-1}>{loading ? <Skeleton /> : view}</main>
      <Footer />
      <Toasts />
      <ConfirmDialog />
    </div>
  )
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}
