export const PRICE_RANGES = {
  "": ["Any price", 0, Infinity],
  "0-10": ["Under $10", 0, 10],
  "10-25": ["$10 – $25", 10, 25],
  "25-50": ["$25 – $50", 25, 50],
  "50+": ["$50 and up", 50, Infinity],
};

export const SORTS = {
  featured: ["Featured", null],
  "price-asc": ["Price: low to high", (a, b) => a.price - b.price],
  "price-desc": ["Price: high to low", (a, b) => b.price - a.price],
  rating: ["Top rated", (a, b) => (b.rating || 0) - (a.rating || 0)],
  newest: ["Newest", (a, b) => new Date(b.created_at) - new Date(a.created_at)],
};

export function applyCatalogFilters(products, { category, tag, type, brand, price = "", search = "", sort = "featured" }) {
  const [, min, max] = PRICE_RANGES[price] || PRICE_RANGES[""];
  const q = search.trim().toLowerCase();
  const list = products.filter(
    (p) =>
      (!category || p.category === category) &&
      (!tag || p.tag_list?.includes(tag)) &&
      (!type || p.product_type === type) &&
      (!brand || p.brand === brand) &&
      Number(p.price) >= min &&
      Number(p.price) < max &&
      (!q || [p.name, p.brand, p.description].some((f) => f?.toLowerCase().includes(q)))
  );
  const compare = SORTS[sort]?.[1];
  return compare ? list.sort(compare) : list;
}

// Sorted unique non-empty values of a product field, for filter dropdowns.
export const uniqueValues = (products, field) => [...new Set(products.map((p) => p[field]).filter(Boolean))].sort();
