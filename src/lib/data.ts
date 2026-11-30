// Shared product / order / review data and pure helpers used by every page.
export const A = `${import.meta.env.BASE_URL}assets/`

export const CATEGORIES = ['Smartphones', 'Laptops', 'Audio', 'Tablets', 'Wearables', 'Gaming', 'Cameras'] as const

export type Variation = { name: string; delta: number }
export type Product = {
  id: string
  name: string
  category: string
  price: number
  oldPrice: number
  image: string
  rating: number
  reviews: number
  stock: number
  variations: Variation[]
  badge?: string
  isNew?: boolean
  description: string
  highlights: string[]
  specs: [string, string][]
}

const v = (name: string, delta = 0): Variation => ({ name, delta })

export const products: Product[] = [
  {
    id: 'iphone', name: 'iPhone 15 Pro 256GB', category: 'Smartphones', price: 59990, oldPrice: 64990, image: '03dcb.png', rating: 4.8, reviews: 120, stock: 14, badge: 'New', isNew: true,
    variations: [v('Natural Titanium • 256GB'), v('Blue Titanium • 256GB'), v('Natural Titanium • 512GB', 10000)],
    description: 'A powerful titanium smartphone with an advanced 48MP camera system, all-day battery life, and a brilliant Super Retina XDR display. Built for creators, gamers, and everyday life.',
    highlights: ['A17 Pro chip with 6-core GPU', '6.1" Super Retina XDR display', '48MP Main camera with 5x zoom', 'USB-C with fast charging'],
    specs: [['Display', '6.1" Super Retina XDR OLED'], ['Chip', 'A17 Pro'], ['Camera', '48MP + 12MP + 12MP'], ['Battery', 'Up to 23 hours video'], ['Connectivity', '5G, Wi-Fi 6E, USB-C'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'iphonepm', name: 'iPhone 15 Pro Max 256GB', category: 'Smartphones', price: 74990, oldPrice: 79990, image: '59f03.png', rating: 4.9, reviews: 128, stock: 10, badge: 'Bestseller',
    variations: [v('Natural Titanium • 256GB'), v('Black Titanium • 256GB'), v('Natural Titanium • 512GB', 12000)],
    description: 'The biggest iPhone display ever with the longest battery life and a 5x telephoto camera, wrapped in aerospace-grade titanium.',
    highlights: ['6.7" Super Retina XDR display', '5x optical zoom telephoto', 'A17 Pro chip', 'Action button and USB-C'],
    specs: [['Display', '6.7" Super Retina XDR OLED'], ['Chip', 'A17 Pro'], ['Camera', '48MP + 12MP + 12MP (5x)'], ['Battery', 'Up to 29 hours video'], ['Connectivity', '5G, Wi-Fi 6E, USB-C'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'galaxy', name: 'Samsung Galaxy S24 Ultra', category: 'Smartphones', price: 69990, oldPrice: 74990, image: '0dabb.png', rating: 4.7, reviews: 96, stock: 8, badge: 'New', isNew: true,
    variations: [v('Titanium Gray • 256GB'), v('Titanium Black • 256GB'), v('Titanium Gray • 512GB', 8000)],
    description: 'Galaxy AI, a 200MP pro-grade camera, built-in S Pen and an immersive 6.8" display in a premium titanium frame.',
    highlights: ['Snapdragon 8 Gen 3 for Galaxy', '200MP quad camera system', 'Built-in S Pen', '5,000mAh battery'],
    specs: [['Display', '6.8" Dynamic AMOLED 2X, 120Hz'], ['Chip', 'Snapdragon 8 Gen 3'], ['Camera', '200MP + 50MP + 12MP + 10MP'], ['Battery', '5,000mAh, 45W charging'], ['Connectivity', '5G, Wi-Fi 7, USB-C'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'macbook', name: 'MacBook Air M2 13″', category: 'Laptops', price: 59990, oldPrice: 64990, image: 'd839f.png', rating: 4.8, reviews: 1245, stock: 9, badge: 'Bestseller',
    variations: [v('Space Gray • 512GB'), v('Silver • 512GB'), v('Space Gray • 1TB', 15000)],
    description: 'The MacBook Air M2 13″ delivers exceptional performance, a stunning Liquid Retina display, and all-day battery life in a thin and lightweight design—perfect for work, study, and everyday use.',
    highlights: ['Apple M2 Chip', '13.6″ Liquid Retina Display', '8GB Unified Memory', 'Up to 18 hours battery'],
    specs: [['Chip', 'Apple M2, 8-core CPU, 10-core GPU'], ['Display', '13.6" Liquid Retina, 500 nits'], ['Memory', '8GB unified memory'], ['Storage', '512GB SSD'], ['Battery', 'Up to 18 hours'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'macbookm3', name: 'MacBook Air M3 13″', category: 'Laptops', price: 74990, oldPrice: 79990, image: 'b76c6.png', rating: 4.9, reviews: 94, stock: 12, isNew: true, badge: 'New',
    variations: [v('Midnight • 256GB • 8GB'), v('Starlight • 512GB • 16GB', 20000), v('Space Gray • 512GB • 16GB', 20000)],
    description: 'Supercharged by the M3 chip with a gorgeous display, Wi-Fi 6E and a fanless, silent design that goes all day on a charge.',
    highlights: ['Apple M3 chip', 'Two external displays support', 'Fanless silent design', 'MagSafe charging'],
    specs: [['Chip', 'Apple M3, 8-core CPU, 10-core GPU'], ['Display', '13.6" Liquid Retina'], ['Memory', '8GB / 16GB unified memory'], ['Storage', '256GB / 512GB SSD'], ['Battery', 'Up to 18 hours'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'ipad', name: 'iPad Pro 11″ M4', category: 'Tablets', price: 54990, oldPrice: 59990, image: '7141f.png', rating: 4.8, reviews: 73, stock: 7, isNew: true, badge: 'New',
    variations: [v('Space Black • 256GB'), v('Silver • 256GB'), v('Space Black • 512GB', 10000)],
    description: 'The thinnest Apple product ever with a breathtaking Ultra Retina XDR display and the incredible M4 chip.',
    highlights: ['Ultra Retina XDR tandem OLED', 'M4 chip', 'Apple Pencil Pro support', 'Face ID'],
    specs: [['Display', '11" Ultra Retina XDR'], ['Chip', 'Apple M4'], ['Storage', '256GB'], ['Camera', '12MP wide + LiDAR'], ['Connectivity', 'Wi-Fi 6E, USB-C (Thunderbolt)'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'sony', name: 'Sony WH-1000XM5', category: 'Audio', price: 14990, oldPrice: 16990, image: '1f6cd.png', rating: 4.9, reviews: 485, stock: 22, badge: 'Bestseller',
    variations: [v('Wireless Headphones • Black'), v('Wireless Headphones • Silver')],
    description: 'Industry-leading noise cancellation with exceptional sound, crystal-clear calls, and up to 30 hours of battery life.',
    highlights: ['Industry-leading noise cancellation', '30-hour battery life', 'Multipoint Bluetooth', 'Quick charge: 3 min = 3 hours'],
    specs: [['Type', 'Over-ear wireless'], ['Noise Cancelling', 'Dual processors, 8 microphones'], ['Battery', 'Up to 30 hours'], ['Connectivity', 'Bluetooth 5.2, 3.5mm'], ['Weight', '250g'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'airpods', name: 'AirPods Pro (2nd Gen)', category: 'Audio', price: 14990, oldPrice: 15990, image: '44952.png', rating: 4.8, reviews: 204, stock: 31,
    variations: [v('White • USB-C'), v('White • Lightning', -500)],
    description: 'Immersive sound, adaptive audio, and upgraded active noise cancellation in a compact, comfortable design.',
    highlights: ['Active Noise Cancellation', 'Adaptive Transparency', 'Personalized Spatial Audio', 'Up to 6 hours listening'],
    specs: [['Chip', 'Apple H2'], ['Noise Cancelling', 'Active + Adaptive'], ['Battery', '6h (30h with case)'], ['Charging', 'USB-C, MagSafe, Qi'], ['Water Resistance', 'IP54'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'jbl', name: 'JBL Flip 6 Speaker', category: 'Audio', price: 7490, oldPrice: 8490, image: 'a32aa.png', rating: 4.7, reviews: 76, stock: 18,
    variations: [v('Portable Speaker • Black'), v('Portable Speaker • Blue')],
    description: 'Bold JBL Original Pro Sound in a rugged, waterproof and dustproof portable speaker with 12 hours of playtime.',
    highlights: ['IP67 waterproof and dustproof', '12 hours of playtime', 'PartyBoost pairing', 'Bluetooth 5.1'],
    specs: [['Output Power', '30W RMS'], ['Battery', 'Up to 12 hours'], ['Water Resistance', 'IP67'], ['Connectivity', 'Bluetooth 5.1'], ['Weight', '550g'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'watch', name: 'Apple Watch Series 9', category: 'Wearables', price: 23990, oldPrice: 26990, image: '7ae96.png', rating: 4.8, reviews: 150, stock: 11,
    variations: [v('45mm • Midnight Aluminum'), v('45mm • Silver Aluminum'), v('41mm • Midnight Aluminum', -2000)],
    description: 'A smarter, brighter watch with powerful health insights, fitness tracking, and seamless iPhone connectivity.',
    highlights: ['S9 SiP with Double Tap', 'Always-On Retina display', 'Blood oxygen and ECG', '18-hour battery life'],
    specs: [['Case Size', '45mm'], ['Chip', 'S9 SiP'], ['Display', 'Always-On Retina, 2000 nits'], ['Sensors', 'ECG, Blood Oxygen, Temperature'], ['Water Resistance', '50m'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'dualsense', name: 'DualSense Wireless Controller', category: 'Gaming', price: 3990, oldPrice: 4490, image: '3e9f7.png', rating: 4.9, reviews: 112, stock: 25,
    variations: [v('Midnight Black'), v('Cosmic Red', 200)],
    description: 'Feel your games with haptic feedback, adaptive triggers, and a built-in microphone, all in a signature comfortable design.',
    highlights: ['Haptic feedback', 'Adaptive triggers', 'Built-in microphone', 'USB-C rechargeable'],
    specs: [['Compatibility', 'PS5, PC, Mobile'], ['Connectivity', 'Bluetooth 5.1, USB-C'], ['Battery', '1,560mAh'], ['Weight', '280g'], ['Features', 'Motion sensor, speaker'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'sonycam', name: 'Sony Alpha a6400', category: 'Cameras', price: 51990, oldPrice: 56990, image: 'f016d.png', rating: 4.8, reviews: 64, stock: 6,
    variations: [v('Body Only', -9000), v('16–50mm Lens Kit')],
    description: 'A compact mirrorless camera with real-time Eye AF, 4K video and blazing fast 11fps shooting.',
    highlights: ['24.2MP APS-C sensor', 'Real-time Eye AF', '4K movie recording', '11fps continuous shooting'],
    specs: [['Sensor', '24.2MP APS-C Exmor CMOS'], ['Video', '4K 30p'], ['Autofocus', '425-point phase detection'], ['Display', '3" tilting touchscreen'], ['Battery', '360 shots'], ['Warranty', '1 year official warranty']],
  },
  {
    id: 'drone', name: 'DJI Mini 4 Pro Combo', category: 'Cameras', price: 45990, oldPrice: 49990, image: '06897.png', rating: 4.8, reviews: 140, stock: 5, isNew: true, badge: 'New',
    variations: [v('Fly More Combo • RC 2'), v('Standard • RC-N2', -12000)],
    description: 'A lightweight sub-250g camera drone with omnidirectional obstacle sensing and cinematic 4K/60fps HDR video.',
    highlights: ['Under 249g', 'Omnidirectional obstacle sensing', '4K/60fps HDR video', '34-minute flight time'],
    specs: [['Weight', '< 249g'], ['Camera', '1/1.3" CMOS, 48MP'], ['Video', '4K/60fps HDR'], ['Flight Time', 'Up to 34 minutes'], ['Range', 'Up to 20km (FCC)'], ['Warranty', '1 year official warranty']],
  },
]

export const getProduct = (id: string) => products.find(p => p.id === id)
export const unitPrice = (p: Product, variation?: string) => p.price + (p.variations.find(x => x.name === variation)?.delta ?? 0)
export const unitOldPrice = (p: Product, variation?: string) => p.oldPrice + (p.variations.find(x => x.name === variation)?.delta ?? 0)
export const discountPct = (p: Product) => Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100)
export const money = (n: number) => `₱${n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const available = (p: Product, sold: Record<string, number>) => Math.max(0, p.stock - (sold[p.id] || 0))

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
export const fmtDateTime = (iso: string | number) => {
  const d = new Date(iso)
  return `${d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })} | ${d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })}`
}
export const fmtTime = (iso: string | number) => new Date(iso).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })

// ---------- Reviews ----------
export type Review = { id: string; productId: string; author: string; email?: string; rating: number; title: string; text: string; date: string; verified: boolean }

const NAMES = ['Maria Santos', 'Juan dela Cruz', 'Angelica Reyes', 'Mark Villanueva', 'Jasmine Flores', 'Carlo Mendoza', 'Patricia Lim', 'Rico Bautista', 'Samantha Cruz', 'Paolo Garcia', 'Bea Ramos', 'Joshua Tan', 'Katrina Aquino', 'Miguel Torres']
const ASPECT: Record<string, string> = { Smartphones: 'camera and battery life', Laptops: 'speed and display', Audio: 'sound quality', Tablets: 'display and performance', Wearables: 'health tracking and design', Gaming: 'feel and responsiveness', Cameras: 'image quality' }
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const PATTERNS = { high: [5, 5, 5, 4, 5, 5, 4, 5, 3, 5], mid: [5, 4, 5, 4, 5, 3, 5, 4, 4, 2], low: [4, 5, 4, 3, 5, 4, 2, 4, 5, 3] }

function reviewText(p: Product, rating: number, i: number) {
  const a = ASPECT[p.category] || 'quality'
  const t: Record<number, string[]> = {
    5: [`Excellent ${a}! The ${p.name} exceeded my expectations. Fast shipping and well-packaged.`, `Absolutely love it. The ${a} is top-notch and it arrived authentic and sealed. Highly recommended.`, `Worth every peso. ${p.name} works flawlessly and the seller was very responsive.`],
    4: [`Very good ${a}. Only minor nitpick is the price, but the ${p.name} delivers where it counts.`, `Great purchase overall. Delivery took a day longer than expected but the ${p.name} is perfect.`],
    3: [`Decent ${p.name}. The ${a} is good but I expected a bit more for the price.`],
    2: [`The ${a} is fine, but the box arrived dented and setup took longer than expected.`],
    1: [`Not what I hoped for. Had an issue with my ${p.name}; support helped, but it was a hassle.`],
  }
  const list = t[rating]
  return list[(i + hash(p.id)) % list.length]
}

export function seedReviews(p: Product): Review[] {
  const pattern = p.rating >= 4.85 ? PATTERNS.high : p.rating >= 4.75 ? PATTERNS.mid : PATTERNS.low
  const h = hash(p.id)
  return pattern.map((rating, i) => {
    const title = rating >= 5 ? 'Excellent!' : rating === 4 ? 'Great value' : rating === 3 ? 'Good, not perfect' : 'Could be better'
    return {
      id: `seed-${p.id}-${i}`,
      productId: p.id,
      author: NAMES[(h + i * 5) % NAMES.length],
      rating,
      title,
      text: reviewText(p, rating, i),
      date: new Date(Date.now() - (i * 11 + (h % 9) + 3) * 86400000).toISOString(),
      verified: i % 4 !== 3,
    }
  })
}

export function ratingSummary(p: Product, userReviews: Review[]) {
  const base = p.rating >= 4.85 ? [3, 3, 6, 18, 70] : p.rating >= 4.75 ? [3, 4, 8, 23, 62] : [4, 5, 11, 28, 52]
  const dist = base.map(pct => Math.round((pct / 100) * p.reviews))
  userReviews.forEach(r => { dist[r.rating - 1]++ })
  const count = p.reviews + userReviews.length
  const avg = (p.rating * p.reviews + userReviews.reduce((s, r) => s + r.rating, 0)) / count
  return { avg, count, dist }
}

// ---------- Accounts / orders ----------
export type CartItem = { id: string; qty: number; variation: string }
export type Address = { id: string; label: string; name: string; phone: string; region: string; province: string; city: string; barangay: string; street: string; postal: string }
export type OrderItem = { productId: string; name: string; image: string; variation: string; qty: number; price: number; oldPrice: number }
export type Order = {
  id: string
  date: string
  items: OrderItem[]
  subtotal: number
  savings: number
  discount: number
  coupon?: string
  shipping: number
  shippingMethod: string
  total: number
  payment: { method: string; detail: string; status: 'Paid' | 'Pending' | 'Pay on delivery' }
  address: Address
  cancelledAt?: string
}
export type ChatMsg = { id: string; from: 'me' | 'them'; text: string; time: string }
export type Notif = { id: string; text: string; date: string; read: boolean; link?: string }
export type UserData = {
  name: string; email: string; phone: string; password: string; createdAt: string
  cart: CartItem[]; wishlist: string[]; orders: Order[]; addresses: Address[]
  notifications: Notif[]; chats: Record<string, ChatMsg[]>; coupon?: string
}
export const blankUser = (email: string, name: string, password: string): UserData => ({
  name, email, phone: '', password, createdAt: new Date().toISOString(), cart: [], wishlist: [], orders: [], addresses: [], notifications: [], chats: {},
})

// ---------- Pricing ----------
export const COUPONS: Record<string, { label: string; min: number }> = {
  WELCOME50: { label: '₱500 off orders of ₱1,000 or more', min: 1000 },
  TECH10: { label: '10% off (up to ₱5,000)', min: 2000 },
  FREESHIP: { label: 'Free standard shipping', min: 0 },
}
export const FREE_SHIPPING_MIN = 5000
export const SHIPPING_OPTIONS = [
  { id: 'Standard', label: 'Standard Delivery', eta: '2–3 business days', fee: 150 },
  { id: 'Express', label: 'Express Delivery', eta: 'Next business day', fee: 350 },
]

export function priceLines(lines: { price: number; oldPrice: number; qty: number }[], shippingMethod: string, coupon?: string) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const savings = lines.reduce((s, l) => s + (l.oldPrice - l.price) * l.qty, 0)
  let discount = 0
  const c = coupon ? COUPONS[coupon] : undefined
  if (coupon && c && subtotal >= c.min) {
    if (coupon === 'WELCOME50') discount = 500
    if (coupon === 'TECH10') discount = Math.min(5000, Math.round(subtotal * 0.1))
  }
  const opt = SHIPPING_OPTIONS.find(o => o.id === shippingMethod) || SHIPPING_OPTIONS[0]
  let shipping = lines.length === 0 ? 0 : opt.fee
  if (opt.id === 'Standard' && (subtotal >= FREE_SHIPPING_MIN || (coupon === 'FREESHIP' && c))) shipping = 0
  return { subtotal, savings, discount, shipping, total: Math.max(0, subtotal - discount + shipping), count: lines.reduce((s, l) => s + l.qty, 0) }
}

// ---------- Order status (time based demo simulation) ----------
export const STAGES = [
  { title: 'Order Confirmed', short: 'Confirmed', desc: 'Your order has been received.', offset: 0 },
  { title: 'Preparing Your Parcel', short: 'Preparing', desc: 'Your items are being packed.', offset: 45_000 },
  { title: 'Out for Delivery', short: 'Out for Delivery', desc: 'The delivery rider is on the way to your address.', offset: 120_000 },
  { title: 'Delivered', short: 'Delivered', desc: 'Your parcel has arrived!', offset: 300_000 },
]
export const stageIndex = (o: Order, now: number) => {
  const el = now - Date.parse(o.date)
  let i = 0
  STAGES.forEach((s, k) => { if (el >= s.offset) i = k })
  return i
}
export const orderStatus = (o: Order, now: number) => (o.cancelledAt ? 'Cancelled' : STAGES[stageIndex(o, now)].short)
export const etaRange = (o: Order) => {
  const d = Date.parse(o.date)
  const days = o.shippingMethod === 'Express' ? [1, 1] : [2, 3]
  const a = new Date(d + days[0] * 86400000), b = new Date(d + days[1] * 86400000)
  const mo = (x: Date) => x.toLocaleDateString('en-PH', { month: 'long' })
  return days[0] === days[1] ? `${mo(a)} ${a.getDate()}, ${a.getFullYear()}` : `${mo(a)} ${a.getDate()} – ${mo(a) === mo(b) ? '' : mo(b) + ' '}${b.getDate()}, ${b.getFullYear()}`
}
export const addressLine = (a: Address) => `${a.street}, Barangay ${a.barangay}, ${a.city}, ${a.province}, ${a.region} ${a.postal}, Philippines`

// ---------- Validation ----------
export const isEmailLike = (s: string) => /^\S+@\S+$/.test(s.trim())
export const isPhone = (s: string) => /^(09|\+639)\d{9}$/.test(s.replace(/[\s-]/g, ''))
export const luhn = (num: string) => {
  const d = num.replace(/\D/g, '')
  if (d.length < 13 || d.length > 19) return false
  let sum = 0
  d.split('').reverse().forEach((c, i) => { let n = +c; if (i % 2) { n *= 2; if (n > 9) n -= 9 } sum += n })
  return sum % 10 === 0
}
export const cardBrand = (num: string) => {
  const d = num.replace(/\D/g, '')
  if (/^4/.test(d)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard'
  if (/^3[47]/.test(d)) return 'Amex'
  return ''
}
export const formatCard = (s: string) => {
  const d = s.replace(/\D/g, '').slice(0, 19)
  return cardBrand(d) === 'Amex' ? d.replace(/^(\d{4})(\d{0,6})(\d{0,5}).*/, (_, a, b, c) => [a, b, c].filter(Boolean).join(' ')) : d.replace(/(\d{4})(?=\d)/g, '$1 ')
}
export const formatExpiry = (s: string) => {
  const d = s.replace(/\D/g, '').slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}
export const expiryValid = (s: string) => {
  const m = /^(\d{2})\/(\d{2})$/.exec(s)
  if (!m) return false
  const mm = +m[1], yy = 2000 + +m[2]
  if (mm < 1 || mm > 12) return false
  const now = new Date()
  return yy > now.getFullYear() || (yy === now.getFullYear() && mm >= now.getMonth() + 1)
}

export const REGIONS = ['NCR (Metro Manila)', 'CAR – Cordillera', 'Region I – Ilocos', 'Region II – Cagayan Valley', 'Region III – Central Luzon', 'Region IV-A – CALABARZON', 'MIMAROPA', 'Region V – Bicol', 'Region VI – Western Visayas', 'Region VII – Central Visayas', 'Region VIII – Eastern Visayas', 'Region IX – Zamboanga Peninsula', 'Region X – Northern Mindanao', 'Region XI – Davao', 'Region XII – SOCCSKSARGEN', 'Region XIII – Caraga', 'BARMM']

export const PAYMENT_METHODS = [
  { id: 'GCash', label: 'GCash', desc: 'Pay with your GCash wallet', icon: 'wallet', color: '#0a5cff' },
  { id: 'Maya', label: 'Maya', desc: 'Pay with your Maya wallet', icon: 'wallet', color: '#00a56a' },
  { id: 'COD', label: 'Cash on Delivery (COD)', desc: 'Pay when your parcel arrives', icon: 'truck', color: '#101827' },
  { id: 'Bank Transfer', label: 'Bank Transfer', desc: 'Transfer to our bank account', icon: 'bank', color: '#101827' },
  { id: 'Debit Card', label: 'Debit Card', desc: 'Visa, Mastercard, Amex', icon: 'card', color: '#101827' },
  { id: 'Credit Card', label: 'Credit Card', desc: 'Visa, Mastercard, Amex', icon: 'card', color: '#101827' },
] as const
