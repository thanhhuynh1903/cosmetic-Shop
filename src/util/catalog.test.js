import { applyCatalogFilters, uniqueValues } from "./catalog";

const products = [
  { id: 1, name: "Red Lip", brand: "nyx", product_type: "lipstick", price: "8.0", rating: 4, tag_list: ["Vegan"] },
  { id: 2, name: "Big Lash", brand: "maybelline", product_type: "mascara", price: "12.5", rating: 5, tag_list: [] },
  { id: 3, name: "Glow Base", brand: "nyx", product_type: "foundation", price: "25", rating: null, description: "Dewy finish" },
];

test("combines filters", () => {
  expect(applyCatalogFilters(products, { brand: "nyx", price: "0-10" }).map((p) => p.id)).toEqual([1]);
  expect(applyCatalogFilters(products, { tag: "Vegan", type: "lipstick" }).map((p) => p.id)).toEqual([1]);
  expect(applyCatalogFilters(products, { search: "dewy" }).map((p) => p.id)).toEqual([3]);
  expect(applyCatalogFilters(products, { price: "10-25" }).map((p) => p.id)).toEqual([2]); // 25 belongs to the next bucket
});

test("sorts without mutating the source list", () => {
  expect(applyCatalogFilters(products, { sort: "price-desc" }).map((p) => p.id)).toEqual([3, 2, 1]);
  expect(applyCatalogFilters(products, { sort: "rating" }).map((p) => p.id)).toEqual([2, 1, 3]);
  expect(products.map((p) => p.id)).toEqual([1, 2, 3]);
});

test("uniqueValues", () => {
  expect(uniqueValues(products, "brand")).toEqual(["maybelline", "nyx"]);
});

test("toVnd rounds to the nearest thousand dong", () => {
  const { toVnd } = require("./zustandFx");
  expect(toVnd(12.99, 26074)).toBe("339,000 ₫");
});
