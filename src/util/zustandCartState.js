import { create } from "zustand";

export const TAX_RATE = 0.08;
export const formatMoney = (n) => `$${(Number(n) || 0).toFixed(2)}`;
export const getTotals = (items) => {
  const subtotal = items.reduce((s, i) => s + (Number(i.price) || 0) * i.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  return { subtotal, tax, shipping: 0, total: subtotal + tax };
};
//Phai tim hieu ro ve cac trang thai trong cart "NOTE : phai hieu code khuc nay quan trong"
const useCartStore = create((set) => ({
  isOpen: false,
  cart: JSON.parse(localStorage.getItem("cart")) || [],
  toggleDrawer: () => set((state) => ({ isOpen: !state.isOpen })),
  openDrawer: () => set({ isOpen: true }),
  closeDrawer: () => set({ isOpen: false }),
  addToCart: (product) =>
    set((state) => {
      const existingProduct = state.cart.find(
        (item) => item.id === product.id && item.color === product.color
      );
      let updatedCart;
      if (existingProduct) {
        updatedCart = state.cart.map((item) =>
          item.id === product.id && item.color === product.color
            ? { ...item, quantity: item.quantity + product.quantity }
            : item
        );
      } else {
        updatedCart = [
          ...state.cart,
          {
            ...product,
            quantity: product.quantity,
            uniqueId: `${product.id}-${product.color || "default"}`,
          },
        ];
      }
      localStorage.setItem("cart", JSON.stringify(updatedCart));
      return { cart: updatedCart };
    }),
  updateQuantity: (uniqueId, quantity) =>
    set((state) => {
      const updatedCart = state.cart.map((item) =>
        item.uniqueId === uniqueId ? { ...item, quantity } : item
      );
      localStorage.setItem("cart", JSON.stringify(updatedCart));
      return { cart: updatedCart };
    }),
  removeFromCart: (uniqueId) =>
    set((state) => {
      const updatedCart = state.cart.filter((item) => item.uniqueId !== uniqueId);
      localStorage.setItem("cart", JSON.stringify(updatedCart));
      return { cart: updatedCart };
    }),
  removeAllCart: () =>
    set((state) => {
      const updatedCart = [];
      localStorage.setItem("cart", JSON.stringify(updatedCart));
      return { cart: updatedCart };
    }),
}));

export default useCartStore;
