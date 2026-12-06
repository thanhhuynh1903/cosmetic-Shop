import { Heart } from "lucide-react";
import useWishlistStore from "../../util/zustandWishlist";

export default function WishlistButton({ product, className = "" }) {
  const saved = useWishlistStore((s) => s.items.some((p) => p.id === product.id));
  const toggle = useWishlistStore((s) => s.toggle);
  return (
    <button type="button" onClick={() => toggle(product)} aria-pressed={saved} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} className={`grid place-items-center rounded-full transition ${saved ? "text-rose" : "text-ink/50 hover:text-rose"} ${className}`}>
      <Heart size={18} className={saved ? "fill-current" : ""} />
    </button>
  );
}
