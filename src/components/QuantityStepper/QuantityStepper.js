import { Minus, Plus } from "lucide-react";

export default function QuantityStepper({ value, onChange, size = "sm" }) {
  const pad = size === "lg" ? "h-12 px-2" : "h-9 px-1";
  return (
    <div className={`inline-flex items-center rounded-full border border-ink/15 bg-white ${pad}`}>
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)} className="grid h-7 w-7 place-items-center rounded-full text-ink/70 hover:bg-cream disabled:opacity-30">
        <Minus size={14} />
      </button>
      <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(value + 1)} className="grid h-7 w-7 place-items-center rounded-full text-ink/70 hover:bg-cream">
        <Plus size={14} />
      </button>
    </div>
  );
}
