import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import useCartStore, { formatMoney } from "../../util/zustandCartState";
import QuantityStepper from "../QuantityStepper/QuantityStepper";

export default function CardOrder({ item }) {
  const { updateQuantity, removeFromCart } = useCartStore();
  return (
    <motion.li layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60 }} className="flex gap-4 rounded-2xl bg-white p-3 shadow-sm">
      <img src={item.image} alt={item.name} className="h-24 w-20 shrink-0 rounded-xl bg-cream object-contain p-1" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <p className="line-clamp-2 text-sm font-medium text-ink">{item.name}</p>
          <p className="shrink-0 text-sm font-semibold">{formatMoney(item.price * item.quantity)}</p>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs capitalize text-ink/50">
          {item.color && <span className="h-3.5 w-3.5 rounded-full ring-1 ring-ink/10" style={{ background: item.color }} />}
          {item.type?.replace(/_/g, " ") || "—"}
        </div>
        <div className="mt-auto flex items-center justify-between pt-2">
          <QuantityStepper value={item.quantity} onChange={(q) => updateQuantity(item.uniqueId, q)} />
          <button onClick={() => removeFromCart(item.uniqueId)} aria-label={`Remove ${item.name}`} className="grid h-9 w-9 place-items-center rounded-full text-ink/40 transition hover:bg-red-50 hover:text-red-500">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </motion.li>
  );
}
