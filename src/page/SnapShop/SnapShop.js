import { useMemo, useState } from "react";
import { Camera, Loader2, Sparkles, Upload } from "lucide-react";
import Card from "../../components/Card/Card";
import { chatJSON } from "../../util/hf";
import { PRODUCT_TYPES, closestShade, searchProducts } from "../../util/makeupApi";

const PROMPT = `Look at this photo and identify the main makeup product (or the makeup look) in it.
Reply with ONLY a JSON object and nothing else:
{"product_type": one of ${JSON.stringify(PRODUCT_TYPES)} or null if there is no makeup, "shade_hex": "#rrggbb" main color of the product as it appears, "shade_name": "short English color name", "summary": "one short sentence describing what you see"}`;

// Downscale to keep the request small; returns a JPEG data URL.
const toDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 640 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("That file isn't an image we can read."));
    img.src = URL.createObjectURL(file);
  });

export default function SnapShop() {
  const [photo, setPhoto] = useState(null);
  const [result, setResult] = useState(null);
  const [shade, setShade] = useState("#c28b7a");
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | analyzing | done | error
  const [error, setError] = useState("");

  const analyze = async (file) => {
    if (!file) return;
    setStatus("analyzing");
    setError("");
    setResult(null);
    setProducts([]);
    try {
      const dataUrl = await toDataUrl(file);
      setPhoto(dataUrl);
      const ai = await chatJSON([
        { role: "user", content: [{ type: "text", text: PROMPT }, { type: "image_url", image_url: { url: dataUrl } }] },
      ]);
      if (!PRODUCT_TYPES.includes(ai.product_type)) throw new Error("We couldn't spot a makeup product in this photo. Try a closer shot.");
      setResult(ai);
      if (/^#[0-9a-f]{6}$/i.test(ai.shade_hex)) setShade(ai.shade_hex.toLowerCase());
      setProducts(await searchProducts({ product_type: ai.product_type }));
      setStatus("done");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  };

  const ranked = useMemo(
    () =>
      products
        .map((product) => ({ product, match: closestShade(product, shade) }))
        .sort((a, b) => (a.match?.distance ?? Infinity) - (b.match?.distance ?? Infinity))
        .slice(0, 12),
    [products, shade]
  );

  return (
    <div className="bg-cream pb-16">
      <section className="mx-auto w-[92%] max-w-7xl pt-10 md:pt-16">
        <p className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-rose"><Sparkles size={14} /> AI visual search</p>
        <h1 className="mt-2 text-4xl font-semibold md:text-5xl">Snap & Shop</h1>
        <p className="mt-3 max-w-xl text-ink/60">Upload a photo of a lipstick, a nail color or a makeup look you love. Our AI finds the product type and the closest shades in our catalog.</p>

        <div className="mt-8 grid gap-6 md:grid-cols-[360px_1fr]">
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); analyze(e.dataTransfer.files[0]); }}
            className={`relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-3xl border-2 border-dashed border-ink/15 bg-white text-center transition hover:border-rose ${status === "analyzing" ? "pointer-events-none opacity-60" : ""}`}
          >
            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => analyze(e.target.files[0])} />
            {photo ? (
              <img src={photo} alt="Your upload" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <>
                <span className="grid h-16 w-16 place-items-center rounded-full bg-rose-light text-rose"><Camera size={28} /></span>
                <span className="font-medium">Take or upload a photo</span>
                <span className="text-xs text-ink/50">or drop an image here</span>
              </>
            )}
            {photo && status !== "analyzing" && (
              <span className="absolute bottom-3 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-medium backdrop-blur"><Upload size={14} /> Try another photo</span>
            )}
            {status === "analyzing" && (
              <span className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-medium"><span className="flex items-center gap-2"><Loader2 className="animate-spin" size={18} /> Analyzing…</span></span>
            )}
          </label>

          <div className="rounded-3xl bg-white p-6">
            {status === "error" && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">{error}</p>}
            {status === "idle" && <p className="text-sm text-ink/50">Results will appear here. Your photo is sent to Hugging Face for analysis and is not stored by us.</p>}
            {result && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs uppercase tracking-widest text-ink/40">We see</p>
                  <p className="mt-1 text-2xl font-semibold capitalize">{result.product_type.replace(/_/g, " ")}</p>
                  {result.summary && <p className="mt-1 text-sm text-ink/60">{result.summary}</p>}
                </div>
                <label className="flex items-center gap-4">
                  <input type="color" value={shade} onChange={(e) => setShade(e.target.value)} className="h-12 w-12 cursor-pointer rounded-full border-0 bg-transparent" aria-label="Adjust shade" />
                  <span>
                    <span className="block text-sm font-medium">{result.shade_name || "Detected shade"} <span className="text-ink/40">{shade}</span></span>
                    <span className="text-xs text-ink/50">Not quite right? Tap the swatch to fine-tune the shade.</span>
                  </span>
                </label>
              </div>
            )}
          </div>
        </div>
      </section>

      {status === "done" && (
        <section className="mx-auto mt-12 w-[92%] max-w-7xl">
          <h2 className="mb-6 text-2xl font-semibold">Closest matches</h2>
          {ranked.length ? (
            <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
              {ranked.map(({ product, match }) => (
                <div key={product.id}>
                  {match && (
                    <p className="mb-2 flex items-center gap-2 text-xs text-ink/60">
                      <span className="h-4 w-4 rounded-full ring-1 ring-ink/10" style={{ background: match.hex_value }} />
                      <span className="truncate">{match.colour_name || "Closest shade"}</span>
                    </p>
                  )}
                  <Card product={product} shade={match?.hex_value} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-ink/60">No products found for this type yet.</p>
          )}
        </section>
      )}
    </div>
  );
}
