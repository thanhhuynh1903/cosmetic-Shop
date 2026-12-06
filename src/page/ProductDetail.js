import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Star, Truck, RotateCcw } from "lucide-react";
import Breadcrumbs from "../components/breadcrumbs/breadcrumbs";
import ColorPicker from "../components/ColorPicker/ColorPicker";
import QuantityStepper from "../components/QuantityStepper/QuantityStepper";
import ProductDetailSkeleton from "../components/SkeleteLoading/SketeLoadingDetail";
import RelatedProducts from "./Products/RelatedProduct";
import WishlistButton from "../components/WishlistButton/WishlistButton";
import VndPrice from "../components/VndPrice/VndPrice";
import useDetailStore from "../util/zustandfetchDetail";
import useCartStore, { formatMoney } from "../util/zustandCartState";
import useAllProductStore from "../util/zustandfetchAllproduct";

export default function ProductDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const presetShade = searchParams.get("shade");
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState("description");
  const [selectedColor, setSelectedColor] = useState(null);
  const [showColorHint, setShowColorHint] = useState(false);
  const { product, isLoading, error, fetchProductDetail, relatedProducts, isLoadingRelated, errorRelated, fetchRelatedProducts } = useDetailStore();
  const { addToCart, openDrawer } = useCartStore();
  const { setTagFilter, setCategoryFilter } = useAllProductStore();

  useEffect(() => {
    setQuantity(1);
    setSelectedColor(null);
    if (id) fetchProductDetail(id);
  }, [id, fetchProductDetail]);

  useEffect(() => {
    if (product?.brand) fetchRelatedProducts(product.brand, product.product_type, product.id);
  }, [product, fetchRelatedProducts]);

  // Arriving from Snap & Shop preselects the matched shade.
  useEffect(() => {
    if (presetShade && product?.product_colors?.some((c) => c.hex_value === presetShade)) setSelectedColor(presetShade);
  }, [product, presetShade]);

  if (isLoading || (!product && !error)) return <ProductDetailSkeleton />;
  if (error)
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <p className="text-lg font-medium">We couldn't load this product.</p>
        <button onClick={() => navigate("/products")} className="mt-6 rounded-full bg-ink px-6 py-3 text-sm text-white">Back to shop</button>
      </div>
    );

  const colors = product.product_colors || [];
  const needsColor = colors.length > 0 && !selectedColor;
  const purchasable = Number(product.price) > 0;

  const add = () => {
    if (!purchasable) return false;
    if (needsColor) return setShowColorHint(true);
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.api_featured_image,
      color: selectedColor,
      type: product.product_type,
      quantity,
    });
    return true;
  };

  const selectColor = (hex) => {
    setSelectedColor(hex);
    setShowColorHint(false);
  };

  const goToTag = (tag) => {
    setCategoryFilter("");
    setTagFilter(tag);
    navigate("/products");
  };

  return (
    <div className="bg-cream">
      <div className="mx-auto w-[92%] max-w-7xl">
        <Breadcrumbs productName={product.name} />
        <div className="grid gap-10 pb-12 md:grid-cols-2 lg:gap-16">
          {/* Media */}
          <div className="md:sticky md:top-24 md:self-start">
            <div className="aspect-square overflow-hidden rounded-[2rem] bg-white">
              <img src={product.api_featured_image} alt={product.name} className="h-full w-full object-contain p-10" />
            </div>
          </div>

          {/* Buy box */}
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-rose">{product.brand}</p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight md:text-4xl">{product.name}</h1>
            <div className="mt-3 flex items-center gap-3 text-sm text-ink/60">
              <span className="flex">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} size={16} className={product.rating >= i ? "fill-amber-400 text-amber-400" : "text-ink/20"} />
                ))}
              </span>
              {product.rating ? `${product.rating} / 5` : "No ratings yet"}
              <span className="capitalize">· {product.product_type?.replace(/_/g, " ")}</span>
            </div>
            <p className="mt-6 flex items-baseline gap-3">
              <span className="text-3xl font-semibold">{formatMoney(product.price)}</span>
              <VndPrice usd={Number(product.price)} className="text-sm text-ink/50" />
            </p>
            {purchasable ? <p className="mt-1 text-sm font-medium text-emerald-600">In stock</p> : <p className="mt-1 text-sm font-medium text-red-500">Currently unavailable</p>}

            <div className="mt-8 border-t border-ink/10 pt-6">
              <ColorPicker colors={colors} selectedColor={selectedColor} onColorSelect={selectColor} />
              {showColorHint && <p className="mt-2 text-sm text-red-500" role="alert">Please choose a shade first.</p>}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <QuantityStepper value={quantity} onChange={setQuantity} size="lg" />
              <WishlistButton product={product} className="h-12 w-12 border border-ink/15 bg-white" />
              <button disabled={!purchasable} onClick={() => add() && openDrawer()} className="h-12 flex-1 disabled:opacity-40 rounded-full bg-ink px-8 text-sm font-semibold text-white transition hover:bg-rose">
                Add to bag
              </button>
              <button disabled={!purchasable} onClick={() => add() && navigate("/checkout")} className="h-12 disabled:opacity-40 w-full rounded-full border border-ink px-8 text-sm font-semibold transition hover:bg-ink hover:text-white sm:w-auto">
                Buy now
              </button>
            </div>

            <ul className="mt-6 grid gap-2 text-sm text-ink/60">
              <li className="flex items-center gap-2"><Truck size={16} /> Free shipping, cash on delivery</li>
              <li className="flex items-center gap-2"><RotateCcw size={16} /> Free returns within 30 days</li>
            </ul>

            <div className="mt-10">
              <div className="flex gap-6 border-b border-ink/10" role="tablist">
                {["description", "details"].map((t) => (
                  <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`-mb-px border-b-2 pb-3 text-sm capitalize transition ${tab === t ? "border-ink font-medium" : "border-transparent text-ink/50"}`}>
                    {t}
                  </button>
                ))}
              </div>
              {tab === "description" ? (
                <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-ink/70">{product.description?.trim() || "This product doesn't have a description."}</p>
              ) : (
                <dl className="mt-5 grid grid-cols-[120px_1fr] gap-y-3 text-sm">
                  <dt className="text-ink/50">Brand</dt><dd className="capitalize">{product.brand || "—"}</dd>
                  <dt className="text-ink/50">Type</dt><dd className="capitalize">{product.product_type?.replace(/_/g, " ") || "—"}</dd>
                  <dt className="text-ink/50">Category</dt><dd className="capitalize">{product.category || "—"}</dd>
                  <dt className="text-ink/50">Tags</dt>
                  <dd className="flex flex-wrap gap-2">
                    {product.tag_list?.length
                      ? product.tag_list.map((tag) => (
                          <button key={tag} onClick={() => goToTag(tag)} className="rounded-full border border-rose/40 px-3 py-1 text-xs text-rose-dark hover:bg-rose-light">{tag}</button>
                        ))
                      : "—"}
                  </dd>
                </dl>
              )}
            </div>
          </div>
        </div>
      </div>
      <RelatedProducts products={relatedProducts} isLoading={isLoadingRelated} error={errorRelated} />
    </div>
  );
}
