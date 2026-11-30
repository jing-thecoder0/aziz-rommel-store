import { FormEvent, ReactNode, useState } from 'react'
import { Address, addressLine, fmtDateTime, isPhone, REGIONS } from '../lib/data'
import { useStore } from '../lib/store'
import { Btn, Empty, Icon, Modal } from '../components/ui'

const Field = ({ label, err, children }: { label: string; err?: string; children: ReactNode }) => <label className={err ? 'invalid' : ''}>{label}{children}{err && <small className="field-err">{err}</small>}</label>

function AddressModal({ initial, onSave, onClose }: { initial?: Address; onSave: (a: Address) => void; onClose: () => void }) {
  const [f, setF] = useState<Address>(initial || { id: `addr-${Date.now()}`, label: 'Home', name: '', phone: '', region: REGIONS[0], province: '', city: '', barangay: '', street: '', postal: '' })
  const [e, setE] = useState<Record<string, string>>({})
  const set = (k: keyof Address) => (ev: { target: { value: string } }) => setF({ ...f, [k]: ev.target.value })
  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    const er: Record<string, string> = {}
    if (f.name.trim().length < 2) er.name = 'Enter the recipient’s name.'
    if (!isPhone(f.phone)) er.phone = 'Enter a valid PH mobile number.'
    if (!f.province.trim()) er.province = 'Required.'
    if (!f.city.trim()) er.city = 'Required.'
    if (!f.barangay.trim()) er.barangay = 'Required.'
    if (!f.street.trim()) er.street = 'Required.'
    if (!/^\d{4}$/.test(f.postal)) er.postal = '4-digit postal code.'
    setE(er)
    if (!Object.keys(er).length) onSave({ ...f, name: f.name.trim(), phone: f.phone.replace(/\s/g, '') })
  }
  return (
    <Modal title={initial ? 'Edit address' : 'Add new address'} onClose={onClose} wide>
      <form className="form-grid modal-form" onSubmit={submit} noValidate>
        <Field label="Full name" err={e.name}><input value={f.name} onChange={set('name')} /></Field>
        <Field label="Contact number" err={e.phone}><input value={f.phone} onChange={set('phone')} placeholder="09XX XXX XXXX" inputMode="tel" /></Field>
        <Field label="Region"><select value={f.region} onChange={set('region')}>{REGIONS.map(r => <option key={r}>{r}</option>)}</select></Field>
        <Field label="Province" err={e.province}><input value={f.province} onChange={set('province')} /></Field>
        <Field label="City / Municipality" err={e.city}><input value={f.city} onChange={set('city')} /></Field>
        <Field label="Barangay" err={e.barangay}><input value={f.barangay} onChange={set('barangay')} /></Field>
        <Field label="House no., street, unit" err={e.street}><input value={f.street} onChange={set('street')} /></Field>
        <Field label="Postal code" err={e.postal}><input value={f.postal} onChange={set('postal')} maxLength={4} inputMode="numeric" /></Field>
        <Field label="Label"><select value={f.label} onChange={set('label')}><option>Home</option><option>Work</option><option>Other</option></select></Field>
        <div className="modal-actions full"><button type="button" className="outline" onClick={onClose}>Cancel</button><button className="primary">Save address</button></div>
      </form>
    </Modal>
  )
}

export default function Account({ tab = 'profile' }: { tab?: string }) {
  const { user, guest, go, updateUser, logout, confirm, toast } = useStore()
  const u = user || guest
  const [profile, setProfile] = useState({ name: u.name, phone: u.phone })
  const [perr, setPerr] = useState('')
  const [busy, setBusy] = useState(false)
  const [pw, setPw] = useState({ cur: '', next: '', again: '' })
  const [pwErr, setPwErr] = useState('')
  const [addr, setAddr] = useState<Address | 'new' | null>(null)
  const unread = u.notifications.filter(n => !n.read).length

  const saveProfile = (e: FormEvent) => {
    e.preventDefault()
    if (profile.name.trim().length < 2) return setPerr('Please enter your full name.')
    if (profile.phone && !isPhone(profile.phone)) return setPerr('Enter a valid PH mobile number (09XX XXX XXXX) or leave it blank.')
    setPerr(''); setBusy(true)
    setTimeout(() => { updateUser(x => ({ ...x, name: profile.name.trim(), phone: profile.phone.replace(/\s/g, '') })); setBusy(false); toast('success', 'Profile updated.') }, 500)
  }
  const changePw = (e: FormEvent) => {
    e.preventDefault()
    if (pw.cur !== u.password) return setPwErr('Your current password is incorrect.')
    if (!pw.next) return setPwErr('Enter a new password.')
    if (pw.next !== pw.again) return setPwErr('New passwords do not match.')
    setPwErr(''); updateUser(x => ({ ...x, password: pw.next })); setPw({ cur: '', next: '', again: '' }); toast('success', 'Password changed.')
  }
  const saveAddress = (a: Address) => {
    updateUser(x => ({ ...x, addresses: x.addresses.some(y => y.id === a.id) ? x.addresses.map(y => (y.id === a.id ? a : y)) : [...x.addresses, a] }))
    setAddr(null); toast('success', 'Address saved.')
  }
  const delAddress = async (a: Address) => {
    if (await confirm({ title: 'Delete address?', message: `Remove “${a.label} – ${a.street}” from your saved addresses?`, confirmLabel: 'Delete', danger: true })) { updateUser(x => ({ ...x, addresses: x.addresses.filter(y => y.id !== a.id) })); toast('info', 'Address deleted.') }
  }
  const doLogout = async () => { if (await confirm({ title: 'Log out?', message: 'You can sign back in anytime with your email and password.', confirmLabel: 'Log out' })) { logout(); toast('success', 'You have been logged out.'); go('/') } }
  const openNote = (id: string, link?: string) => { updateUser(x => ({ ...x, notifications: x.notifications.map(n => (n.id === id ? { ...n, read: true } : n)) })); if (link) go(link) }

  const nav: [string, string, string?][] = [['profile', 'Profile'], ['addresses', 'Saved Addresses'], ['notifications', 'Notifications', unread ? String(unread) : undefined], ['security', 'Password']]
  return (
    <div className="page-shell">
      <div className="page-title"><div><span className="eyebrow">AZIZ&ROMMEL STORE</span><h1>My Account</h1></div></div>
      <div className="stat-row">
        <button className="card stat" onClick={() => go('/orders')}><Icon name="box" /><b>{u.orders.length}</b><span>Orders</span></button>
        <button className="card stat" onClick={() => go('/wishlist')}><Icon name="heart" /><b>{u.wishlist.length}</b><span>Wishlist</span></button>
        <button className="card stat" onClick={() => go('/cart')}><Icon name="cart" /><b>{u.cart.reduce((s, x) => s + x.qty, 0)}</b><span>In cart</span></button>
        <button className="card stat" onClick={() => go('/tracking')}><Icon name="truck" /><b>{u.orders.length}</b><span>Track orders</span></button>
      </div>
      <div className="account-layout">
        <aside className="account-nav">
          <div className="avatar">{u.name.slice(0, 1).toUpperCase()}</div><b>{u.name}</b><small>{u.email}</small>
          {nav.map(([id, label, badge]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => go(`/account/${id}`)}>{label}{badge && <i>{badge}</i>}</button>)}
          <hr /><button onClick={() => go('/orders')}>My Orders</button><button onClick={() => go('/wishlist')}>Wishlist</button><button onClick={() => go('/cart')}>Cart</button>
          <button className="logout" onClick={doLogout}><Icon name="logout" size={18} /> Logout</button>
        </aside>
        <section className="card account-content">
          {tab === 'profile' && (
            <form onSubmit={saveProfile}><h2>Edit Profile</h2>
              <div className="form-grid"><label>Full name<input value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} /></label><label>Email address<input disabled value={u.email} /></label><label>Contact number<input value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} placeholder="09XX XXX XXXX" inputMode="tel" /></label><label>Member since<input disabled value={fmtDateTime(u.createdAt).split(' | ')[0]} /></label></div>
              {perr && <p className="error">{perr}</p>}<Btn loading={busy}>Save Changes</Btn>
            </form>
          )}
          {tab === 'addresses' && (
            <div><div className="section-row"><h2>Saved Addresses</h2><button className="primary" onClick={() => setAddr('new')}><Icon name="plus" size={16} /> Add address</button></div>
              {u.addresses.length ? u.addresses.map((a, i) => (
                <div className="address" key={a.id}><Icon name="pin" /><span><b>{a.label} · {a.name}{i === 0 && <em className="tag">Default</em>}</b>{addressLine(a)}<small>{a.phone}</small></span>
                  <div className="row-actions">{i !== 0 && <button className="text-button" onClick={() => { updateUser(x => ({ ...x, addresses: [a, ...x.addresses.filter(y => y.id !== a.id)] })); toast('success', 'Default address updated.') }}>Set default</button>}<button className="text-button" onClick={() => setAddr(a)}>Edit</button><button className="text-button red" onClick={() => delAddress(a)}>Delete</button></div></div>
              )) : <Empty icon="pin" title="No saved addresses" text="Add an address now or save one during checkout." action={() => setAddr('new')} actionLabel="Add address" />}
            </div>
          )}
          {tab === 'notifications' && (
            <div><div className="section-row"><h2>Notifications</h2><div className="head-actions"><button className="outline" disabled={!unread} onClick={() => updateUser(x => ({ ...x, notifications: x.notifications.map(n => ({ ...n, read: true })) }))}>Mark all read</button><button className="outline" disabled={!u.notifications.length} onClick={async () => { if (await confirm({ title: 'Clear notifications?', message: 'All notifications will be removed.', confirmLabel: 'Clear', danger: true })) updateUser(x => ({ ...x, notifications: [] })) }}>Clear all</button></div></div>
              {u.notifications.length ? u.notifications.map(n => <button className={`notification ${n.read ? '' : 'unread'}`} key={n.id} onClick={() => openNote(n.id, n.link)}><i /><span><b>{n.text}</b><small>{fmtDateTime(n.date)}</small></span>{n.link && <Icon name="right" size={18} />}</button>)
                : <Empty icon="bell" title="You're all caught up" text="Order and account updates will appear here." />}
            </div>
          )}
          {tab === 'security' && (
            <form onSubmit={changePw}><h2>Change Password</h2>
              <div className="form-grid one"><label>Current password<input type="password" value={pw.cur} onChange={e => setPw({ ...pw, cur: e.target.value })} autoComplete="current-password" /></label><label>New password<input type="password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></label><label>Confirm new password<input type="password" value={pw.again} onChange={e => setPw({ ...pw, again: e.target.value })} autoComplete="new-password" /></label></div>
              {pwErr && <p className="error">{pwErr}</p>}<button className="primary">Update password</button>
            </form>
          )}
        </section>
      </div>
      {addr && <AddressModal initial={addr === 'new' ? undefined : addr} onSave={saveAddress} onClose={() => setAddr(null)} />}
    </div>
  )
}
