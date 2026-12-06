import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, Rabbit, Sparkles, Truck } from "lucide-react";
import routes from "../../route/routes";
import heroImage from "../../assets/imgs/header.png";

const PERKS = [
  [Leaf, "Natural ingredients"],
  [Rabbit, "Cruelty-free"],
  [Truck, "Free shipping"],
  [Sparkles, "Dermatologist tested"],
];

function Home() {
  return (
    <section className="relative overflow-hidden bg-cream">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-rose-light blur-3xl" />
      <div className="relative mx-auto grid w-[92%] max-w-7xl items-center gap-6 py-10 md:grid-cols-2 md:py-16">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut" }} className="order-2 text-center md:order-1 md:text-left">
          <p className="text-xs uppercase tracking-[0.3em] text-rose">New collection 2026</p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.1] md:text-6xl">
            Natural skincare,
            <br />
            <span className="text-rose">your daily ritual.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-base text-ink/60 md:mx-0">
            Nurturing beauty is not only nurturing the spirit, it also nurtures the person you are.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
            <Link to={routes.products} className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 text-sm font-semibold text-white transition hover:bg-rose">
              Shop now <ArrowRight size={16} className="transition group-hover:translate-x-1" />
            </Link>
            <Link to={routes.about} className="rounded-full border border-ink/15 px-7 py-4 text-sm font-semibold transition hover:border-ink">
              Our story
            </Link>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: "easeOut" }} className="order-1 h-[340px] md:order-2 md:h-[560px]">
          <img src={heroImage} alt="Natural skincare products" className="h-full w-full object-contain" />
        </motion.div>
      </div>

      <ul className="relative mx-auto grid w-[92%] max-w-7xl grid-cols-2 gap-4 border-t border-ink/10 py-8 md:grid-cols-4">
        {PERKS.map(([Icon, label]) => (
          <li key={label} className="flex items-center justify-center gap-3 text-sm text-ink/70 md:justify-start">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-rose shadow-sm"><Icon size={18} /></span>
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Home;
