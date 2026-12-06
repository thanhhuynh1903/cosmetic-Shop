import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Sidebar from "../components/Sidebar/Sidebar";
import Mostlike from "../components/Mostlike/Mostlike";
import ProductsList from "./Products/ProductsList";
import useAllProductStore from "../util/zustandfetchAllproduct";
import useCount from "../util/zustandCount";
import { ShoppingPageSkeleton } from "../components/SkeleteLoading/SkeletonLoading";
import { PRICE_RANGES, SORTS, applyCatalogFilters, uniqueValues } from "../util/catalog";

const PAGE_SIZE = 24;
const label = (v) => v.replace(/_/g, " ");

const Chip = ({ label, onClear }) => (
  <span className="inline-flex items-center gap-2 rounded-full bg-rose-light px-3 py-1.5 text-sm text-rose-dark">
    {label}
    <button onClick={onClear} aria-label={`Remove ${label}`}><X size={14} /></button>
  </span>
);

export default function Shoppingpage() {
  const { products, fetchAllProducts, isLoading, error, categoryFilter, setCategoryFilter, tagFilter, setTagFilter } = useAllProductStore();
  const { setProducts, updateCategoryCount, categoryCount } = useCount();
  const [searchTerm, setSearchTerm] = useState("");
  const [search, setSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [type, setType] = useState("");
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState("");
  const [sort, setSort] = useState("featured");
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchTerm.trim().toLowerCase()), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  useEffect(() => {
    fetchAllProducts();
  }, [fetchAllProducts]);

  useEffect(() => setVisible(PAGE_SIZE), [categoryFilter, tagFilter, type, brand, price, sort, search]);

  useEffect(() => {
    if (products.length > 0) {
      setProducts(products);
      updateCategoryCount();
    }
  }, [products, setProducts, updateCategoryCount]);

  useEffect(() => {
    document.body.style.overflow = filtersOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [filtersOpen]);

  const filtered = useMemo(
    () => applyCatalogFilters(products, { category: categoryFilter, tag: tagFilter, type, brand, price, search, sort }),
    [products, categoryFilter, tagFilter, type, brand, price, search, sort]
  );
  const types = useMemo(() => uniqueValues(products, "product_type"), [products]);
  const brands = useMemo(() => uniqueValues(products, "brand"), [products]);

  const resetFilters = () => {
    setCategoryFilter("");
    setTagFilter("");
    setSearchTerm("");
    setType("");
    setBrand("");
    setPrice("");
  };
  const selectCls = "rounded-full border border-ink/10 bg-white px-4 py-2.5 text-sm capitalize outline-none focus:border-rose";

  if (isLoading && !products.length) return <ShoppingPageSkeleton />;

  const sidebar = (isMobile) => (
    <Sidebar categorys={products} categoryCount={categoryCount} setCategoryFilter={setCategoryFilter} tags={products} setTagFilter={setTagFilter} onClose={() => setFiltersOpen(false)} isMobile={isMobile} />
  );

  return (
    <div className="bg-cream">
      <section className="mx-auto w-[92%] max-w-7xl pb-6 pt-10 md:pt-16">
        <p className="text-xs uppercase tracking-[0.3em] text-rose">The shop</p>
        <h1 className="mt-2 text-4xl font-semibold md:text-5xl">All products</h1>
        <p className="mt-3 text-ink/60">{products.length} products from {brands.length} brands to complete your routine.</p>

        <div className="mt-8 flex gap-3">
          <label className="flex flex-1 items-center gap-3 rounded-full border border-ink/10 bg-white px-5 transition focus-within:border-rose focus-within:ring-4 focus-within:ring-rose/15">
            <Search size={18} className="text-ink/40" />
            <input type="search" placeholder="Search products..." className="flex-1 bg-transparent py-3.5 text-sm outline-none" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </label>
          <button onClick={() => setFiltersOpen(true)} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white md:hidden">
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select aria-label="Product type" value={type} onChange={(e) => setType(e.target.value)} className={selectCls}>
            <option value="">All types</option>
            {types.map((t) => <option key={t} value={t}>{label(t)}</option>)}
          </select>
          <select aria-label="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} className={selectCls}>
            <option value="">All brands</option>
            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <select aria-label="Price" value={price} onChange={(e) => setPrice(e.target.value)} className={selectCls}>
            {Object.entries(PRICE_RANGES).map(([key, [text]]) => <option key={key} value={key}>{text}</option>)}
          </select>
          <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} className={`${selectCls} sm:ml-auto`}>
            {Object.entries(SORTS).map(([key, [text]]) => <option key={key} value={key}>Sort: {text}</option>)}
          </select>
        </div>

        {(categoryFilter || tagFilter || search || type || brand || price) && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {categoryFilter && <Chip label={categoryFilter} onClear={() => setCategoryFilter("")} />}
            {tagFilter && <Chip label={tagFilter} onClear={() => setTagFilter("")} />}
            {search && <Chip label={`"${search}"`} onClear={() => setSearchTerm("")} />}
            {type && <Chip label={label(type)} onClear={() => setType("")} />}
            {brand && <Chip label={brand} onClear={() => setBrand("")} />}
            {price && <Chip label={PRICE_RANGES[price][0]} onClear={() => setPrice("")} />}
            <button onClick={resetFilters} className="text-sm text-ink/50 underline underline-offset-4">Clear all</button>
          </div>
        )}
      </section>

      <section className="mx-auto grid w-[92%] max-w-7xl gap-8 pb-12 md:grid-cols-[240px_1fr]">
        <aside className="hidden md:block">
          <div className="sticky top-24 rounded-3xl bg-white p-5">{sidebar(false)}</div>
        </aside>
        <div>
          {error ? <p className="rounded-3xl bg-white p-8 text-center text-red-500">Could not load products: {error}</p> : (
            <>
              <p className="mb-4 text-sm text-ink/50">Showing {Math.min(visible, filtered.length)} of {filtered.length} products</p>
              <ProductsList products={filtered.slice(0, visible)} onReset={resetFilters} />
              {visible < filtered.length && (
                <button onClick={() => setVisible((v) => v + PAGE_SIZE)} className="mx-auto mt-10 block rounded-full border border-ink px-10 py-3 text-sm font-semibold transition hover:bg-ink hover:text-white">
                  Load more
                </button>
              )}
            </>
          )}
        </div>
      </section>

      <Mostlike />

      <AnimatePresence>
        {filtersOpen && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-ink/40 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFiltersOpen(false)} />
            <motion.div role="dialog" aria-modal="true" aria-label="Filters" className="fixed inset-y-0 left-0 z-[70] w-[85%] max-w-sm overflow-y-auto bg-white p-5 md:hidden" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
              <button onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="float-right grid h-10 w-10 place-items-center rounded-full hover:bg-cream"><X size={20} /></button>
              {sidebar(true)}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
