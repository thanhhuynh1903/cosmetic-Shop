import { motion } from "framer-motion";
import { SearchX } from "lucide-react";
import Card from "../../components/Card/Card";

export default function ProductsList({ products, onReset }) {
  if (!products.length) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white py-20 text-center">
        <SearchX className="text-rose" size={36} />
        <p className="font-medium">No products match your filters</p>
        {onReset && <button onClick={onReset} className="text-sm text-rose underline underline-offset-4">Clear all filters</button>}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, i) => (
        <motion.div key={product.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: (i % 4) * 0.06 }}>
          <Card product={product} />
        </motion.div>
      ))}
    </div>
  );
}
