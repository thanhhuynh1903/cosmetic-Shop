import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser";
import { ArrowLeft, Loader2, Lock, ShoppingBag } from "lucide-react";
import CheckoutSteps from "../components/CheckoutSteps/CheckoutSteps";
import useCartStore, { formatMoney, getTotals } from "../util/zustandCartState";
import useOrderStore from "../util/zustandOrderId";
import validateCheckout from "../util/validateCheckout";
import VndPrice from "../components/VndPrice/VndPrice";

const EMPTY_FORM = {
  email: "", firstName: "", lastName: "", company: "", address: "", apartment: "",
  city: "", province: "", postalCode: "", phone: "", country: "Vietnam",
  newsOffers: false, textOffers: false,
};

const inputCls = (invalid) =>
  `w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-4 ${
    invalid ? "border-red-400 focus:ring-red-100" : "border-ink/10 focus:border-rose focus:ring-rose/15"
  }`;

function Field({ name, label, form, errors, touched, onChange, onBlur, type = "text", optional, className = "", autoComplete }) {
  const error = touched[name] && errors[name];
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-ink/60">
        {label} {optional ? <span className="text-ink/30">(optional)</span> : <span className="text-rose">*</span>}
      </span>
      <input name={name} type={type} value={form[name]} onChange={onChange} onBlur={onBlur} autoComplete={autoComplete} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} className={inputCls(error)} />
      {error && <span id={`${name}-error`} className="mt-1 block text-xs text-red-500">{error}</span>}
    </label>
  );
}

const VN_API = "https://provinces.open-api.vn/api/v2";
const getJSON = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))));

function SelectField({ name, label, value, onChange, options, placeholder, errors, touched, disabled }) {
  const error = touched[name] && errors[name];
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink/60">{label} <span className="text-rose">*</span></span>
      <select name={name} value={value} onChange={onChange} disabled={disabled} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} className={`${inputCls(error)} disabled:opacity-50`}>
        <option value="">{placeholder}</option>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
      {error && <span id={`${name}-error`} className="mt-1 block text-xs text-red-500">{error}</span>}
    </label>
  );
}

// Province -> ward pickers backed by the official 2025 administrative units (34 provinces).
// Falls back to free-text inputs if the address API is unreachable, so checkout never blocks.
function AddressFields({ fieldProps, setForm, setTouched }) {
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [provinceCode, setProvinceCode] = useState("");
  const [apiDown, setApiDown] = useState(false);
  const latest = useRef("");

  useEffect(() => {
    getJSON(`${VN_API}/p/`).then(setProvinces).catch(() => setApiDown(true));
  }, []);

  const pickProvince = (e) => {
    const code = e.target.value;
    const province = provinces.find((p) => String(p.code) === code);
    latest.current = code;
    setProvinceCode(code);
    setWards([]);
    setForm((f) => ({ ...f, province: province?.name || "", city: "" }));
    setTouched((t) => ({ ...t, province: true }));
    if (!code) return;
    getJSON(`${VN_API}/p/${code}?depth=2`)
      .then((data) => latest.current === code && setWards(data.wards || []))
      .catch(() => setApiDown(true));
  };
  const pickWard = (e) => {
    setForm((f) => ({ ...f, city: e.target.value }));
    setTouched((t) => ({ ...t, city: true }));
  };

  if (apiDown) {
    return (
      <>
        <Field name="province" label="Province / City" autoComplete="address-level1" {...fieldProps} />
        <Field name="city" label="Ward / Commune" autoComplete="address-level2" {...fieldProps} />
      </>
    );
  }
  return (
    <>
      <SelectField {...fieldProps} name="province" label="Province / City" value={provinceCode} onChange={pickProvince} placeholder={provinces.length ? "Select province" : "Loading…"} options={provinces.map((p) => [String(p.code), p.name])} disabled={!provinces.length}  />
      <SelectField {...fieldProps} name="city" label="Ward / Commune" value={fieldProps.form.city} onChange={pickWard} placeholder={provinceCode && !wards.length ? "Loading…" : "Select ward"} options={wards.map((w) => [w.name, w.name])} disabled={!wards.length}  />
    </>
  );
}

const Section = ({ title, children }) => (
  <section className="rounded-3xl bg-white p-6 md:p-8">
    <h2 className="mb-5 text-lg font-semibold">{title}</h2>
    {children}
  </section>
);

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, removeAllCart } = useCartStore();
  const addOrder = useOrderStore((s) => s.addOrder);
  const [form, setForm] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const errors = validateCheckout(form);
  const totals = getTotals(cart);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };
  const onBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));
  const fieldProps = { form, errors, touched, onChange, onBlur };

  const sendEmail = (order) =>
    emailjs.send(
      process.env.REACT_APP_SERVICE_ID,
      process.env.REACT_APP_TEMPLATE_ID,
      {
        order_id: order.id,
        orders: order.items.map((item) => ({
          name: item.name,
          image_url: item.image?.startsWith("http") ? item.image : `https:${item.image || ""}`,
          price: item.price,
          units: item.quantity,
        })),
        cost: { shipping: order.totals.shipping, tax: order.totals.tax.toFixed(2), total: order.totals.total.toFixed(2) },
        email: order.customer.email,
      },
      process.env.REACT_APP_USER_ID
    );

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const invalid = Object.keys(errors);
    if (invalid.length) {
      setTouched(Object.fromEntries(invalid.map((name) => [name, true])));
      document.getElementsByName(invalid[0])[0]?.focus();
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    const order = { id: "ORD_" + Date.now(), items: cart, totals, customer: form, createdAt: new Date().toISOString() };
    try {
      await sendEmail(order);
      addOrder(order);
      navigate("/complete");
      removeAllCart();
    } catch (err) {
      console.error("Failed to send order email:", err);
      setSubmitError("We couldn't place your order. Please try again.");
      setSubmitting(false);
    }
  };

  if (!cart.length) {
    return (
      <div className="min-h-screen bg-cream">
        <CheckoutSteps current={0} />
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-24 text-center">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-rose-light text-rose"><ShoppingBag size={32} /></div>
          <p className="text-lg font-medium">Your bag is empty</p>
          <Link to="/products" className="rounded-full bg-ink px-8 py-3 text-sm font-medium text-white hover:bg-rose">Continue shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <CheckoutSteps current={1} />
      <form noValidate onSubmit={onSubmit} className="mx-auto grid w-[92%] max-w-6xl gap-8 py-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <Link to="/products" className="inline-flex items-center gap-2 text-sm text-ink/60 hover:text-ink"><ArrowLeft size={16} /> Continue shopping</Link>

          <Section title="Contact">
            <Field name="email" label="Email" type="email" autoComplete="email" {...fieldProps} />
            <label className="mt-4 flex items-center gap-3 text-sm text-ink/70">
              <input type="checkbox" name="newsOffers" checked={form.newsOffers} onChange={onChange} className="h-4 w-4 accent-rose" />
              Email me with news and offers
            </label>
          </Section>

          <Section title="Shipping address">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-medium text-ink/60">Country/Region</span>
                <select name="country" value={form.country} onChange={onChange} className={inputCls(false)}>
                  <option>Vietnam</option>
                </select>
              </label>
              <Field name="firstName" label="First name" autoComplete="given-name" {...fieldProps} />
              <Field name="lastName" label="Last name" autoComplete="family-name" {...fieldProps} />
              <Field name="company" label="Company" optional className="sm:col-span-2" {...fieldProps} />
              <Field name="address" label="Address" autoComplete="address-line1" className="sm:col-span-2" {...fieldProps} />
              <Field name="apartment" label="Apartment, suite, etc." optional autoComplete="address-line2" className="sm:col-span-2" {...fieldProps} />
              <AddressFields fieldProps={fieldProps} setForm={setForm} setTouched={setTouched} />
              <Field name="postalCode" label="Postal code" autoComplete="postal-code" {...fieldProps} />
              <Field name="phone" label="Phone" type="tel" autoComplete="tel" {...fieldProps} />
            </div>
            <label className="mt-4 flex items-center gap-3 text-sm text-ink/70">
              <input type="checkbox" name="textOffers" checked={form.textOffers} onChange={onChange} className="h-4 w-4 accent-rose" />
              Text me with news and offers
            </label>
          </Section>

          <Section title="Payment">
            <label className="flex items-center gap-3 rounded-xl border-2 border-ink p-4">
              <input type="radio" name="paymentMethod" value="COD" checked readOnly className="h-4 w-4 accent-ink" />
              <span className="font-medium">Cash on Delivery (COD)</span>
            </label>
          </Section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-3xl bg-white p-6 md:p-8">
            <h2 className="mb-5 text-lg font-semibold">Order summary</h2>
            <ul className="max-h-[320px] space-y-4 overflow-y-auto pr-1">
              {cart.map((item) => (
                <li key={item.uniqueId} className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    <img src={item.image} alt={item.name} className="h-16 w-16 rounded-xl bg-cream object-contain p-1" />
                    <span className="absolute -right-2 -top-2 grid h-5 min-w-[20px] place-items-center rounded-full bg-ink px-1 text-[10px] text-white">{item.quantity}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm">{item.name}</p>
                    {item.color && <span className="mt-1 inline-block h-3 w-3 rounded-full ring-1 ring-ink/10" style={{ background: item.color }} />}
                  </div>
                  <p className="text-sm font-medium">{formatMoney(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-2 border-t border-ink/10 pt-5 text-sm">
              <div className="flex justify-between"><dt className="text-ink/60">Subtotal</dt><dd>{formatMoney(totals.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/60">Tax (8%)</dt><dd>{formatMoney(totals.tax)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink/60">Shipping</dt><dd className="text-emerald-600">Free</dd></div>
              <div className="flex justify-between border-t border-ink/10 pt-4 text-lg font-semibold"><dt>Total</dt><dd className="text-right">{formatMoney(totals.total)}<VndPrice usd={totals.total} className="block text-xs font-normal text-ink/50" /></dd></div>
            </dl>
            {submitError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">{submitError}</p>}
            <button type="submit" disabled={submitting} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-sm font-semibold text-white transition hover:bg-rose disabled:opacity-60">
              {submitting ? <><Loader2 size={16} className="animate-spin" /> Placing order…</> : <><Lock size={14} /> Place order</>}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
