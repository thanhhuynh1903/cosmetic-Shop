import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_ORDERS = 50;

// order: the last placed order (confirmation page); orders: history on this device, newest first.
// Each order: { id, items, totals, customer, createdAt }
const useOrderStore = create(
  persist(
    (set) => ({
      order: null,
      orders: [],
      addOrder: (order) => set((s) => ({ order, orders: [order, ...s.orders].slice(0, MAX_ORDERS) })),
    }),
    { name: "orders" }
  )
);

export default useOrderStore;
