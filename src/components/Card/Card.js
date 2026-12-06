import { Link } from "react-router-dom";
import { ArrowUpRight, Star } from "lucide-react";
import { formatMoney } from "../../util/zustandCartState";
import WishlistButton from "../WishlistButton/WishlistButton";

export default function Card({ product, shade }) {
  const shades = product.product_colors?.length || 0;
  const href = `/products/${product.id}${shade ? `?shade=${encodeURIComponent(shade)}` : ""}`;

  return (
    <div className="group relative h-full">
      <Link to={href} className="block h-full">
        <article className="flex h-full flex-col rounded-3xl bg-white p-3 shadow-sm ring-1 ring-ink/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream">
            <img loading="lazy" src={product.api_featured_image} alt={product.name} className="h-full w-full object-contain p-6 transition-transform duration-500 group-hover:scale-110" />
            {shades > 1 && (
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium backdrop-blur">{shades} shades</span>
            )}
          </div>
          <div className="flex flex-1 flex-col px-1 pt-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-rose">{product.brand}</p>
            <h3 className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-ink">{product.name}</h3>
            <div className="mt-auto flex items-center justify-between pt-3">
              <span className="font-semibold">{formatMoney(product.price)}</span>
              <span className="flex items-center gap-3">
                {product.rating && (
                  <span className="flex items-center gap-1 text-xs text-ink/60">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {product.rating}
                  </span>
                )}
                <span className="grid h-8 w-8 place-items-center rounded-full bg-cream transition group-hover:bg-ink group-hover:text-white">
                  <ArrowUpRight size={16} />
                </span>
              </span>
            </div>
          </div>
        </article>
      </Link>
      {/* Sibling of the link, not inside it: a button nested in <a> is invalid HTML. */}
      <WishlistButton product={product} className="absolute right-5 top-5 h-9 w-9 bg-white/90 shadow-sm backdrop-blur duration-300 group-hover:-translate-y-1" />
    </div>
  );
}
