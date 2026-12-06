import { Link } from "react-router-dom";
import { Package, RotateCcw } from "lucide-react";
import useOrderStore from "../../util/zustandOrderId";
import useCartStore, { formatMoney } from "../../util/zustandCartState";

export default function Orders() {
  const orders = useOrderStore((s) => s.orders);
  const { addToCart, openDrawer } = useCartStore();

  const buyAgain = (order) => {
    order.items.forEach(({ uniqueId, ...item }) => addToCart(item));
    openDrawer();
  };

  return (
    <div className="min-h-[60vh] bg-cream">
      <section className="mx-auto w-[92%] max-w-4xl py-10 md:py-16">
        <h1 className="text-4xl font-semibold">My orders</h1>
        <p className="mt-2 text-ink/60">Orders placed on this device.</p>

        {!orders.length ? (
          <div className="mt-8 flex flex-col items-center gap-4 rounded-3xl bg-white py-20 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-rose-light text-rose"><Package size={28} /></span>
            <p className="font-medium">No orders yet</p>
            <Link to="/products" className="rounded-full bg-ink px-8 py-3 text-sm font-medium text-white hover:bg-rose">Start shopping</Link>
          </div>
        ) : (
          <ul className="mt-8 space-y-5">
            {orders.map((order) => (
              <li key={order.id} className="rounded-3xl bg-white p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 pb-4">
                  <div>
                    <p className="font-semibold">{order.id}</p>
                    <p className="text-xs text-ink/50">
                      {new Date(order.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })} · {order.items.reduce((n, i) => n + i.quantity, 0)} items · Cash on delivery
                    </p>
                  </div>
                  <p className="text-lg font-semibold">{formatMoney(order.totals.total)}</p>
                </div>
                <ul className="divide-y divide-ink/5">
                  {order.items.map((item) => (
                    <li key={item.uniqueId} className="flex items-center gap-4 py-3">
                      <img src={item.image} alt="" className="h-14 w-14 rounded-xl bg-cream object-contain p-1" />
                      <Link to={`/products/${item.id}`} className="min-w-0 flex-1 truncate text-sm hover:text-rose">{item.name}</Link>
                      {item.color && <span className="h-4 w-4 shrink-0 rounded-full ring-1 ring-ink/10" style={{ background: item.color }} />}
                      <span className="w-10 text-right text-xs text-ink/50">×{item.quantity}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
                  <p className="text-xs text-ink/50">
                    Ship to {order.customer.firstName} {order.customer.lastName}, {[order.customer.city, order.customer.province].filter(Boolean).join(", ")}
                  </p>
                  <button onClick={() => buyAgain(order)} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-rose">
                    <RotateCcw size={14} /> Buy again
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
