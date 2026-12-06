import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Send, Sparkles, X } from "lucide-react";
import { chatJSON } from "../../util/hf";
import { PRODUCT_TAGS, PRODUCT_TYPES, searchProducts } from "../../util/makeupApi";
import { formatMoney } from "../../util/zustandCartState";

const SYSTEM = `You are the shopping advisor of "Beauty", an online makeup store. Help customers find products.
Always answer with ONLY a JSON object and nothing else:
{"reply": "1-3 short, friendly sentences in English", "filters": {"product_type": one of ${JSON.stringify(PRODUCT_TYPES)} or null, "product_tags": up to 2 of ${JSON.stringify(PRODUCT_TAGS)}, "max_price": number in USD or null, "min_rating": number 1-5 or null}}
Fill "filters" only when the customer is looking for products; otherwise set every filter to null.`;

const SUGGESTIONS = ["Vegan lipstick under $15", "Best-rated mascara", "Oil-free foundation for summer"];
const GREETING = { role: "assistant", content: "Hi! I'm your AI beauty advisor. Tell me what you're looking for and I'll pick products for you." };

export default function BeautyAdvisor() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text) => {
    const question = text.trim();
    if (!question || loading) return;
    const history = [...messages, { role: "user", content: question }];
    setMessages(history);
    setInput("");
    setLoading(true);
    try {
      const { reply, filters } = await chatJSON([
        { role: "system", content: SYSTEM },
        // Drop the greeting; an odd tail of an alternating user/assistant list always starts with "user".
        ...history.slice(1).slice(-7).map(({ role, content }) => ({ role, content })),
      ]);
      const products = await searchProducts(filters).catch(() => []);
      products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      setMessages((m) => [...m, { role: "assistant", content: reply || "Here is what I found.", products: products.slice(0, 4) }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "assistant", content: err.message, error: true }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} aria-label={open ? "Close beauty advisor" : "Open beauty advisor"} className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-ink px-5 py-4 text-sm font-semibold text-white shadow-xl transition hover:bg-rose">
        {open ? <X size={18} /> : <Sparkles size={18} />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask AI advisor"}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.section role="dialog" aria-label="AI beauty advisor" initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.97 }} className="fixed bottom-24 right-3 z-50 flex h-[min(600px,75vh)] w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-ink/10 sm:right-5 sm:w-[400px]">
            <header className="flex items-center gap-3 bg-ink px-5 py-4 text-white">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-rose"><Sparkles size={16} /></span>
              <div>
                <p className="text-sm font-semibold">Beauty Advisor</p>
                <p className="text-xs text-white/60">AI-powered · answers may be imperfect</p>
              </div>
            </header>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-cream p-4" aria-live="polite">
              {messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                  <p className={`inline-block max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "bg-ink text-white" : m.error ? "bg-red-50 text-red-600" : "bg-white"}`}>{m.content}</p>
                  {m.products?.length > 0 && (
                    <ul className="mt-2 space-y-2">
                      {m.products.map((p) => (
                        <li key={p.id}>
                          <Link to={`/products/${p.id}`} className="flex items-center gap-3 rounded-2xl bg-white p-2 transition hover:ring-1 hover:ring-rose">
                            <img src={p.api_featured_image} alt="" className="h-12 w-12 rounded-xl bg-cream object-contain" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm">{p.name}</span>
                              <span className="text-xs text-ink/50">{p.brand} · {p.rating ? `★ ${p.rating}` : "No rating"}</span>
                            </span>
                            <span className="text-sm font-semibold">{formatMoney(p.price)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              {loading && <p className="flex items-center gap-2 text-sm text-ink/50"><Loader2 size={14} className="animate-spin" /> Thinking…</p>}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-full border border-rose/40 bg-white px-3 py-1.5 text-xs text-rose-dark hover:bg-rose-light">{s}</button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-ink/10 p-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. a long-lasting red lipstick" aria-label="Message" maxLength={300} className="flex-1 rounded-full border border-ink/10 px-4 text-sm outline-none focus:border-rose disabled:opacity-50" />
              <button type="submit" disabled={!input.trim() || loading} aria-label="Send" className="grid h-11 w-11 place-items-center rounded-full bg-ink text-white disabled:opacity-40"><Send size={16} /></button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
