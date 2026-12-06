import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Copy, MapPin, Truck } from "lucide-react";
import CheckoutSteps from "../../components/CheckoutSteps/CheckoutSteps";
import useOrderStore from "../../util/zustandOrderId";
import { formatMoney } from "../../util/zustandCartState";

const CompleteOrder = () => {
  const { order } = useOrderStore();
  const [copied, setCopied] = useState(false);

  if (!order) {
    return (
      <div className="min-h-screen bg-cream">
        <CheckoutSteps current={2} />
        <div className="mx-auto max-w-md py-24 text-center">
          <p className="text-lg font-medium">No recent order found.</p>
          <Link to="/products" className="mt-6 inline-block rounded-full bg-ink px-8 py-3 text-sm text-white hover:bg-rose">Go shopping</Link>
        </div>
      </div>
    );
  }

  const { id, items, totals, customer } = order;
  const copyId = async () => {
    await navigator.clipboard?.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-cream pb-16">
      <CheckoutSteps current={3} />
      <div className="mx-auto w-[92%] max-w-3xl py-12 text-center">
        <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 12 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-rose text-white shadow-lg shadow-rose/30">
          <Check size={40} strokeWidth={3} />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h1 className="mt-6 text-3xl font-semibold md:text-4xl">Thank you, {customer.firstName}!</h1>
          <p className="mt-3 text-ink/60">Your order is confirmed. A confirmation was sent to <strong className="text-ink">{customer.email}</strong>.</p>
          <button onClick={copyId} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm shadow-sm">
            Order <strong>{id}</strong> <Copy size={14} /> <span className="text-ink/50" aria-live="polite">{copied ? "Copied!" : ""}</span>
          </button>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mx-auto grid w-[92%] max-w-3xl gap-6">
        <section className="rounded-3xl bg-white p-6 md:p-8">
          <h2 className="mb-5 text-lg font-semibold">Order details</h2>
          <ul className="space-y-4">
            {items.map((item) => (
              <li key={item.uniqueId} className="flex items-center gap-4">
                <img src={item.image} alt={item.name} className="h-16 w-16 rounded-xl bg-cream object-contain p-1" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm">{item.name}</p>
                  <p className="text-xs text-ink/50">Qty {item.quantity}</p>
                </div>
                <p className="text-sm font-medium">{formatMoney(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-ink/10 pt-5 text-sm">
            <div className="flex justify-between"><dt className="text-ink/60">Subtotal</dt><dd>{formatMoney(totals.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink/60">Tax</dt><dd>{formatMoney(totals.tax)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink/60">Shipping</dt><dd className="text-emerald-600">Free</dd></div>
            <div className="flex justify-between pt-2 text-lg font-semibold"><dt>Total</dt><dd>{formatMoney(totals.total)}</dd></div>
          </dl>
        </section>

        <section className="grid gap-6 rounded-3xl bg-white p-6 text-sm md:grid-cols-2 md:p-8">
          <div>
            <h3 className="mb-2 flex items-center gap-2 font-semibold"><MapPin size={16} className="text-rose" /> Shipping to</h3>
            <p className="text-ink/70">
              {customer.firstName} {customer.lastName}<br />
              {customer.address}{customer.apartment && `, ${customer.apartment}`}<br />
              {customer.city}, {customer.province} {customer.postalCode}<br />
              {customer.country} · {customer.phone}
            </p>
          </div>
          <div>
            <h3 className="mb-2 flex items-center gap-2 font-semibold"><Truck size={16} className="text-rose" /> Delivery</h3>
            <p className="text-ink/70">Cash on delivery. Estimated 3–5 business days. We'll email you when it ships.</p>
          </div>
        </section>

        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/products" className="rounded-full bg-ink px-10 py-4 text-sm font-semibold text-white transition hover:bg-rose">Continue shopping</Link>
          <Link to="/orders" className="rounded-full border border-ink px-10 py-4 text-sm font-semibold transition hover:bg-ink hover:text-white">View my orders</Link>
        </div>
      </motion.div>
    </div>
  );
};

export default CompleteOrder;
