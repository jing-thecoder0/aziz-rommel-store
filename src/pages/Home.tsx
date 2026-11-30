import { A, products } from "../lib/data";
import { useStore } from "../lib/store";
import { Benefits, Icon, ProductCard } from "../components/ui";
import type { Product } from "../lib/data";

const TILES: [string, string, string][] = [
  ["Smartphones", "Smartphones", "57cf5.png"],
  ["Laptops", "Laptops", "252bc.png"],
  ["Headphones", "Audio", "8c597.png"],
  ["Tablets", "Tablets", "7141f.png"],
  ["Gaming", "Gaming", "b23b9.png"],
  ["Cameras", "Cameras", "de5d2.png"],
];

type ProductSectionProps = {
  eyebrow: string;
  title: string;
  items: Product[];
  onViewAll: () => void;
};

function ProductSection({ eyebrow, title, items, onViewAll }: ProductSectionProps) {
  return (
    <section className="section tight">
      <div className="section-head">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
        </div>
        <button className="link" onClick={onViewAll}>
          VIEW ALL <Icon name="arrow" size={13} />
        </button>
      </div>
      <div className="product-grid">
        {items.map((product) => (
          <ProductCard key={product.id} p={product} />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const { go, setShopCat, setShopSort, setQuery, toast } = useStore();
  const open = (cat: string, sort = "popular") => {
    setShopCat(cat);
    setShopSort(sort);
    setQuery("");
    go("/shop");
  };
  const best = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 5);
  const fresh = products.filter((p) => p.isNew).slice(0, 5);
  const deals = [...products]
    .sort((a, b) => (b.oldPrice - b.price) / b.oldPrice - (a.oldPrice - a.price) / a.oldPrice)
    .slice(0, 5);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText("WELCOME50");
      toast("success", "Promo code WELCOME50 copied. Apply it in your cart.");
    } catch {
      toast("info", "Promo code: WELCOME50");
    }
  };
  return (
    <div>
      <section className="hero">
        <img src={`${A}319b8.png`} alt="Laptop, smartphone, smartwatch and earbuds" />
        <div>
          <p className="eyebrow">YOUR NEXT CHAPTER IN TECH</p>
          <h1>
            Tech That
            <br />
            <em>Powers</em> AZIZ
          </h1>
          <p>
            Discover the latest electronics, smart devices, and accessories all at the best prices.
          </p>
          <button className="primary" onClick={() => open("All")}>
            SHOP NOW
          </button>
        </div>
      </section>
      <Benefits />
      <section className="section">
        <div className="section-head">
          <div>
            <span className="eyebrow">SHOP SMARTER</span>
            <h2>Popular Categories</h2>
          </div>
          <button className="link" onClick={() => open("All")}>
            VIEW ALL <Icon name="arrow" size={13} />
          </button>
        </div>
        <div className="category-grid">
          {TILES.map(([label, cat, img]) => (
            <button className="category" key={label} onClick={() => open(cat)}>
              <img src={A + img} alt="" loading="lazy" />
              <b>{label}</b>
            </button>
          ))}
        </div>
      </section>
      <ProductSection
        eyebrow="CUSTOMER FAVORITES"
        title="Best Sellers"
        items={best}
        onViewAll={() => open("All", "popular")}
      />
      <section className="promo">
        <div>
          <span className="eyebrow">LIMITED TIME PROMOTION</span>
          <h2>Latest gadgets at best prices.</h2>
          <p>
            Use code <b>WELCOME50</b> for ₱500 off your first order of ₱1,000 or more. Free standard
            shipping on orders over ₱5,000.
          </p>
          <div className="promo-actions">
            <button className="primary" onClick={() => open("All", "discount")}>
              Shop deals
            </button>
            <button className="outline" onClick={copy}>
              <Icon name="copy" size={16} /> Copy code
            </button>
          </div>
        </div>
        <img src={`${A}8de7e.png`} alt="Latest gadgets" loading="lazy" />
      </section>
      <ProductSection
        eyebrow="JUST LANDED"
        title="New Arrivals"
        items={fresh}
        onViewAll={() => open("All")}
      />
      <ProductSection
        eyebrow="BIGGEST SAVINGS"
        title="Hot Deals"
        items={deals}
        onViewAll={() => open("All", "discount")}
      />
    </div>
  );
}
