import { useMemo, useState } from 'react'
import { A, available, CATEGORIES, discountPct, money, products } from '../lib/data'
import { useStore } from '../lib/store'
import { Empty, Icon, ProductCard } from '../components/ui'

const PAGE = 9
export default function Shop() {
  const { query, setQuery, shopCat, setShopCat, shopSort, setShopSort, sold } = useStore()
  const [max, setMax] = useState(100000)
  const [min, setMin] = useState(0)
  const [rating, setRating] = useState(0)
  const [stockOnly, setStockOnly] = useState(false)
  const [show, setShow] = useState(PAGE)
  const [panel, setPanel] = useState(false)

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = products.filter(p =>
      (shopCat === 'All' || p.category === shopCat) && p.price >= min && p.price <= max && p.rating >= rating &&
      (!stockOnly || available(p, sold) > 0) && (!q || `${p.name} ${p.category}`.toLowerCase().includes(q)))
    const by: Record<string, (a: typeof list[0], b: typeof list[0]) => number> = {
      popular: (a, b) => b.reviews - a.reviews, rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
      low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, discount: (a, b) => discountPct(b) - discountPct(a),
      newest: (a, b) => Number(!!b.isNew) - Number(!!a.isNew),
    }
    return [...list].sort(by[shopSort] || by.popular)
  }, [query, shopCat, min, max, rating, stockOnly, shopSort, sold])

  const active = shopCat !== 'All' || query || min > 0 || max < 100000 || rating > 0 || stockOnly
  const clear = () => { setShopCat('All'); setQuery(''); setMin(0); setMax(100000); setRating(0); setStockOnly(false); setShop() }
  const setShop = () => setShow(PAGE)
  const title = shopSort === 'discount' && shopCat === 'All' && !query ? 'Hot Deals' : shopCat === 'All' ? 'All Products' : shopCat

  return (
    <div className="catalog">
      <div className="catalog-hero">
        <div><span className="eyebrow">THE LATEST TECH</span><h1>Latest Gadgets at <em>Best Prices</em></h1><p>Discover the newest smartphones, laptops, accessories and more.</p></div>
        <img src={`${A}8de7e.png`} alt="" />
      </div>
      <div className="chips" role="tablist" aria-label="Categories">
        {['All', ...CATEGORIES].map(c => <button key={c} role="tab" aria-selected={shopCat === c} className={shopCat === c ? 'active' : ''} onClick={() => { setShopCat(c); setShop() }}>{c}</button>)}
      </div>
      <div className="catalog-body">
        <aside className={`filters${panel ? ' open' : ''}`}>
          <div className="filters-head"><h3>Filters</h3><button className="icon-btn close-filters" aria-label="Close filters" onClick={() => setPanel(false)}><Icon name="x" size={20} /></button></div>
          <label>Search<input value={query} onChange={e => { setQuery(e.target.value); setShop() }} placeholder="Product name or category" /></label>
          <label>Category<select value={shopCat} onChange={e => { setShopCat(e.target.value); setShop() }}>{['All', ...CATEGORIES].map(c => <option key={c}>{c}</option>)}</select></label>
          <div className="price-fields"><label>Min price<input type="number" min={0} value={min} onChange={e => setMin(Math.max(0, +e.target.value || 0))} /></label><label>Max price<input type="number" min={0} value={max} onChange={e => setMax(+e.target.value || 0)} /></label></div>
          <label>Up to {money(max).replace('.00', '')}<input type="range" min={1000} max={100000} step={1000} value={Math.min(max, 100000)} onChange={e => setMax(+e.target.value)} /></label>
          <label>Minimum rating<select value={rating} onChange={e => setRating(+e.target.value)}><option value={0}>Any rating</option><option value={4.7}>4.7 stars & up</option><option value={4.8}>4.8 stars & up</option><option value={4.9}>4.9 stars</option></select></label>
          <label className="check"><input type="checkbox" checked={stockOnly} onChange={e => setStockOnly(e.target.checked)} /> In stock only</label>
          <button className="outline wide" onClick={clear} disabled={!active}>Clear all filters</button>
          <button className="primary wide show-results" onClick={() => setPanel(false)}>Show {shown.length} results</button>
        </aside>
        <section className="results">
          <div className="results-head">
            <div><h2>{title}</h2><p className="muted">{shown.length} product{shown.length === 1 ? '' : 's'}{query && <> for “{query}”</>}</p></div>
            <div className="results-tools">
              <button className="outline filter-toggle" onClick={() => setPanel(true)}><Icon name="filter" size={16} /> Filters</button>
              <select value={shopSort} onChange={e => setShopSort(e.target.value)} aria-label="Sort products">
                <option value="popular">Sort by: Popular</option><option value="rating">Top rated</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="discount">Biggest discount</option><option value="newest">New arrivals</option>
              </select>
            </div>
          </div>
          {shown.length > 0 ? <>
            <div className="product-grid four">{shown.slice(0, show).map(p => <ProductCard key={p.id} p={p} />)}</div>
            {show < shown.length && <div className="load-more"><button className="outline" onClick={() => setShow(show + PAGE)}>Load more ({shown.length - show} remaining)</button></div>}
          </> : <Empty icon="search" title="No products found" text="Try a different search or adjust your filters." action={clear} actionLabel="Clear filters" />}
        </section>
      </div>
    </div>
  )
}
