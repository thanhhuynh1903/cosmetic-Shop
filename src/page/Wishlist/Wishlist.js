import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import ProductsList from "../Products/ProductsList";
import useWishlistStore from "../../util/zustandWishlist";

export default function Wishlist() {
  const items = useWishlistStore((s) => s.items);
  return (
    <div className="min-h-[60vh] bg-cream">
      <section className="mx-auto w-[92%] max-w-7xl py-10 md:py-16">
        <h1 className="text-4xl font-semibold">Wishlist</h1>
        <p className="mt-2 text-ink/60">{items.length ? `${items.length} saved product${items.length > 1 ? "s" : ""}. Tap the heart to remove.` : "Save products you love and come back to them anytime."}</p>
        <div className="mt-8">
          {items.length ? (
            <ProductsList products={items} />
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-3xl bg-white py-20 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-rose-light text-rose"><Heart size={28} /></span>
              <p className="font-medium">Your wishlist is empty</p>
              <Link to="/products" className="rounded-full bg-ink px-8 py-3 text-sm font-medium text-white hover:bg-rose">Browse products</Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
