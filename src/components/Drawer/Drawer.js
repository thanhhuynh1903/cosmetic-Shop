import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, X } from "lucide-react";
import useCartStore, { formatMoney, getTotals } from "../../util/zustandCartState";
import CardOrder from "../CardOrder/CardOrder";
import VndPrice from "../VndPrice/VndPrice";

export default function Drawer() {
  const { isOpen, closeDrawer, cart } = useCartStore();
  const navigate = useNavigate();
  const { subtotal } = getTotals(cart);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeDrawer]);

  const checkout = () => {
    closeDrawer();
    navigate("/checkout");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div key="overlay" className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDrawer} />
          <motion.aside key="panel" role="dialog" aria-modal="true" aria-label="Shopping bag" className="fixed right-0 top-0 z-[70] flex h-full w-full flex-col bg-cream shadow-2xl sm:w-[440px]" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 32, stiffness: 300 }}>
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="text-lg font-semibold">Your bag <span className="text-ink/40">({cart.length})</span></h2>
              <button onClick={closeDrawer} aria-label="Close bag" className="grid h-10 w-10 place-items-center rounded-full hover:bg-rose-light">
                <X size={20} />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <div className="grid h-20 w-20 place-items-center rounded-full bg-rose-light text-rose"><ShoppingBag size={32} /></div>
                <p className="text-lg font-medium">Your bag is empty</p>
                <p className="text-sm text-ink/50">Find something you'll love.</p>
                <Link to="/products" onClick={closeDrawer} className="mt-2 rounded-full bg-ink px-8 py-3 text-sm font-medium text-white hover:bg-rose">Start shopping</Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => <CardOrder key={item.uniqueId} item={item} />)}
                  </AnimatePresence>
                </ul>
                <div className="space-y-4 border-t border-ink/10 bg-white px-6 py-5">
                  <div className="flex justify-between text-base">
                    <span>Subtotal</span>
                    <span className="text-right">
                      <span className="block font-semibold">{formatMoney(subtotal)}</span>
                      <VndPrice usd={subtotal} />
                    </span>
                  </div>
                  <p className="text-xs text-ink/50">Tax calculated at checkout. Shipping is free.</p>
                  <button onClick={checkout} className="w-full rounded-full bg-ink py-4 text-sm font-semibold tracking-wide text-white transition hover:bg-rose">Checkout</button>
                  <button onClick={closeDrawer} className="w-full text-sm text-ink/60 underline-offset-4 hover:underline">Continue shopping</button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
