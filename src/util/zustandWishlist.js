import { create } from "zustand";
import { persist } from "zustand/middleware";

// Only the fields cards need, to keep localStorage small.
const pick = ({ id, name, brand, price, api_featured_image, product_colors, rating, product_type }) => ({
  id, name, brand, price, api_featured_image, product_colors, rating, product_type,
});

const useWishlistStore = create(
  persist(
    (set) => ({
      items: [],
      toggle: (product) =>
        set((s) => ({
          items: s.items.some((p) => p.id === product.id) ? s.items.filter((p) => p.id !== product.id) : [pick(product), ...s.items],
        })),
    }),
    { name: "wishlist" }
  )
);

export default useWishlistStore;
