import Card from "../../components/Card/Card";

const RelatedProducts = ({ products = [], isLoading = false, error }) => {
  if (error || (!isLoading && !products.length)) return null;
  return (
    <section className="mx-auto w-[92%] max-w-7xl py-16">
      <p className="text-xs uppercase tracking-[0.3em] text-rose">From the same brand</p>
      <h2 className="mb-8 mt-2 text-3xl font-semibold">You may also like</h2>
      <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
        {isLoading
          ? [...Array(4)].map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-white" />)
          : products.map((product) => <Card key={product.id} product={product} />)}
      </div>
    </section>
  );
};

export default RelatedProducts;
