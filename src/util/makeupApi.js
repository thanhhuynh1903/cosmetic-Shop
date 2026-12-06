const API = "https://makeup-api.herokuapp.com/api/v1/products.json";

export const PRODUCT_TYPES = ["blush", "bronzer", "eyebrow", "eyeliner", "eyeshadow", "foundation", "lip_liner", "lipstick", "mascara", "nail_polish"];
export const PRODUCT_TAGS = ["Vegan", "Natural", "Organic", "Gluten Free", "Hypoallergenic", "cruelty free", "oil free", "silicone free", "alcohol free", "Non-GMO", "EWG Verified"];

// Query the catalog with filters an AI produced; anything outside the known values is dropped.
export async function searchProducts({ product_type, product_tags, max_price, min_rating } = {}) {
  const params = new URLSearchParams();
  if (PRODUCT_TYPES.includes(product_type)) params.set("product_type", product_type);
  const tags = (product_tags || []).filter((t) => PRODUCT_TAGS.includes(t));
  if (tags.length) params.set("product_tags", tags.join(","));
  if (Number(max_price) > 0) params.set("price_less_than", max_price);
  if (Number(min_rating) > 0) params.set("rating_greater_than", min_rating);
  if (![...params.keys()].length) return [];
  const res = await fetch(`${API}?${params}`);
  if (!res.ok) throw new Error("Could not load products.");
  return (await res.json()).filter((p) => Number(p.price) > 0);
}

const toRgb = (hex = "") => {
  const m = hex.trim().match(/^#?([0-9a-f]{6})/i);
  return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null;
};

// The product shade closest to `hex` (RGB distance), or null if the product has no usable shades.
export function closestShade(product, hex) {
  const target = toRgb(hex);
  if (!target) return null;
  let best = null;
  for (const shade of product.product_colors || []) {
    const rgb = toRgb(shade.hex_value);
    if (!rgb) continue;
    const distance = Math.hypot(rgb[0] - target[0], rgb[1] - target[1], rgb[2] - target[2]);
    if (!best || distance < best.distance) best = { ...shade, distance };
  }
  return best;
}
