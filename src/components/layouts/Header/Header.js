import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Heart, Menu, Package, X, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import routes from "../../../route/routes";
import useCartStore from "../../../util/zustandCartState";
import useWishlistStore from "../../../util/zustandWishlist";
import { hasHF } from "../../../util/hf";
import "./Header.css";

const LINKS = [
  ["Home", routes.home],
  ["Shop", routes.products],
  ...(hasHF ? [["Snap & Shop", routes.snap]] : []),
  ["About", routes.about],
  ["Blog", routes.blog],
  ["Contact", routes.content],
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { cart, openDrawer } = useCartStore();
  const count = cart.reduce((n, item) => n + item.quantity, 0);
  const saved = useWishlistStore((s) => s.items.length);
  const iconCls = "relative grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-rose-light";

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-cream/80 shadow-sm backdrop-blur-lg" : "bg-cream"}`}>
      <div className="mx-auto flex h-16 w-[92%] max-w-7xl items-center justify-between md:h-20">
        <Link to="/" className="custom-logo text-3xl md:text-4xl">Beauty</Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {LINKS.map(([label, to]) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `relative py-2 text-sm tracking-wide transition-colors ${isActive ? "text-ink" : "text-ink/55 hover:text-ink"}`}>
              {({ isActive }) => (
                <>
                  {label}
                  {isActive && <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-rose" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link to={routes.orders} aria-label="My orders" title="My orders" className={`${iconCls} hidden sm:grid`}>
            <Package size={20} />
          </Link>
          <Link to={routes.wishlist} aria-label={`Wishlist, ${saved} items`} title="Wishlist" className={iconCls}>
            <Heart size={20} />
            {saved > 0 && <span className="absolute right-1 top-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">{saved}</span>}
          </Link>
          <button onClick={openDrawer} aria-label={`Open bag, ${count} items`} title="Bag" className={iconCls}>
            <ShoppingBag size={20} />
            <AnimatePresence>
              {count > 0 && (
                <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute right-1 top-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-rose px-1 text-[10px] font-semibold text-white">
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button className="grid h-11 w-11 place-items-center rounded-full md:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-ink/5 bg-cream md:hidden" aria-label="Mobile">
            {[...LINKS, ["My orders", routes.orders]].map(([label, to]) => (
              <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `block px-[4%] py-4 text-lg ${isActive ? "text-rose" : "text-ink"}`}>
                {label}
              </NavLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
