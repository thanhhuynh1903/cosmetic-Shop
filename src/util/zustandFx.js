import { create } from "zustand";

// USD -> VND rate from a free daily feed; null until loaded (or if the feed is down, so VND is simply hidden).
const useFxStore = create((set, get) => ({
  vnd: null,
  requested: false,
  load: async () => {
    if (get().requested) return;
    set({ requested: true });
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/USD");
      const data = await res.json();
      if (data.result === "success" && data.rates?.VND > 0) set({ vnd: data.rates.VND });
    } catch {
      // keep vnd null: prices still show in USD
    }
  },
}));

// Rounded to the nearest 1,000 ₫, like Vietnamese retail prices.
export const toVnd = (usd, rate) => `${(Math.round((usd * rate) / 1000) * 1000).toLocaleString("en-US")} ₫`;

export default useFxStore;
