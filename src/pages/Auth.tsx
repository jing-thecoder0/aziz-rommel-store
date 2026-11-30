import { FormEvent, useState } from 'react'
import { A } from '../lib/data'
import { useStore } from '../lib/store'
import { Benefits, Btn, Icon, Logo } from '../components/ui'

export default function Auth({ mode }: { mode: 'login' | 'register' | 'reset' }) {
  const { login, register, resetPassword, go, toast, returnTo, setReturnTo } = useStore()
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', agree: false })
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k: string) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setErr('') }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (mode !== 'login' && f.password !== f.confirm) return setErr('Passwords do not match.')
    if (mode === 'register' && !f.agree) return setErr('Please agree to the Terms of Service and Privacy Policy.')
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      if (mode === 'login') {
        const r = login(f.email, f.password)
        if (r) return setErr(r)
        toast('success', 'Welcome back! You are now signed in.'); const to = returnTo; setReturnTo('/'); go(to === '/login' ? '/' : to)
      } else if (mode === 'register') {
        const r = register(f.name, f.email, f.password)
        if (r) return setErr(r)
        toast('success', 'Account created. Welcome to Aziz&Rommel Store!'); const to = returnTo; setReturnTo('/'); go(to === '/register' ? '/' : to)
      } else {
        const r = resetPassword(f.email, f.password)
        if (r) return setErr(r)
        toast('success', 'Password updated. Please sign in with your new password.'); go('/login')
      }
    }, 700)
  }
  const title = mode === 'register' ? 'Create your account' : mode === 'reset' ? 'Reset your password' : 'Sign in to your account'
  const sub = mode === 'register' ? 'Your smarter shopping experience starts here.' : mode === 'reset' ? 'Enter your account email and choose a new password. No email verification needed.' : 'Your favorite tech is just a sign-in away.'
  const eye = <button type="button" className="eye" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}><Icon name={show ? 'eyeoff' : 'eye'} size={18} /></button>
  return (
    <div className="auth">
      <div className="auth-header"><Logo onClick={() => go('/')} /><span>Need help? <button onClick={() => go('/support')}>Contact Support <Icon name="external" size={13} /></button></span></div>
      <div className="auth-card">
        <section>
          <p className="eyebrow">YOUR NEXT CHAPTER IN TECH</p>
          <h1>{mode === 'register' ? <>Great tech.<br />A smarter start.</> : 'Welcome Back!'}</h1>
          <p>{mode === 'register' ? 'Create your account and discover the latest electronics, exclusive deals, and smarter everyday living.' : 'Sign in to explore the latest electronics, exclusive deals, and must-have smart devices.'}</p>
          <img src={`${A}85f36.png`} alt="Laptop, smartwatch, earbuds and smartphone" />
          <Benefits three />
        </section>
        <form onSubmit={submit} noValidate>
          {mode === 'login' && <span className="auth-icon"><Icon name="user" /></span>}
          <h2>{title}</h2>
          <p className="sub">{sub}</p>
          {mode === 'register' && <label>Full name<span className="input-icon"><Icon name="user" size={18} /><input value={f.name} onChange={set('name')} placeholder="Enter your full name" autoComplete="name" /></span></label>}
          <label>Email address<span className="input-icon"><Icon name="mail" size={18} /><input value={f.email} onChange={set('email')} placeholder="Enter your email address" autoComplete="email" inputMode="email" /></span></label>
          <label>{mode === 'reset' ? 'New password' : 'Password'}<span className="input-icon"><Icon name="lock" size={18} /><input type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} placeholder={mode === 'register' ? 'Create a password' : 'Enter your password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />{eye}</span></label>
          {mode !== 'login' && <label>Confirm password<span className="input-icon"><Icon name="lock" size={18} /><input type={show ? 'text' : 'password'} value={f.confirm} onChange={set('confirm')} placeholder="Re-enter your password" autoComplete="new-password" /></span></label>}
          {mode === 'register' && <label className="check"><input type="checkbox" checked={f.agree} onChange={e => { setF({ ...f, agree: e.target.checked }); setErr('') }} /> <span>I agree to the <button type="button" className="inline" onClick={() => go('/info/terms')}>Terms of Service</button> and <button type="button" className="inline" onClick={() => go('/info/privacy')}>Privacy Policy</button>.</span></label>}
          {mode === 'login' && <div className="forgot"><button type="button" className="text-button" onClick={() => go('/reset')}>Forgot password?</button></div>}
          {err && <p className="error" role="alert">{err}</p>}
          <Btn className="primary wide" loading={busy}>{mode === 'register' ? 'Create account' : mode === 'reset' ? 'Update password' : 'Sign in'} <Icon name="arrow" size={16} /></Btn>
          <div className="divider">or continue with</div>
          <button type="button" className="google" onClick={() => toast('info', 'Google sign-in is disabled in this demo. Use any email-like text and any password instead.')}><img src={`${A}d7629.svg`} alt="" /> Continue with Google</button>
          <p className="crosslink">{mode === 'login' ? 'New to Aziz&Rommel Store?' : mode === 'register' ? 'Already have an account?' : 'Remembered it?'} <button type="button" onClick={() => go(mode === 'login' ? '/register' : '/login')}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
        </form>
      </div>
      <div className="auth-footer"><span>© {new Date().getFullYear()} AZIZ&ROMMEL STORE. All rights reserved.</span><span><Icon name="lock" size={12} /> Secure & encrypted</span><span><button onClick={() => go('/info/privacy')}>Privacy Policy</button><button onClick={() => go('/info/terms')}>Terms of Service</button></span></div>
    </div>
  )
}
