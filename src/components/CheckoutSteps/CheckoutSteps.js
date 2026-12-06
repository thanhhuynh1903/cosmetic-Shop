import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const STEPS = ["Bag", "Details", "Confirmation"];

// Logo + progress bar shared by the checkout and confirmation pages.
export default function CheckoutSteps({ current }) {
  return (
    <div className="border-b border-ink/10 bg-white">
      <div className="mx-auto flex w-[92%] max-w-6xl flex-col items-center gap-4 py-5 md:flex-row md:justify-between">
        <Link to="/" className="custom-logo text-4xl">Beauty</Link>
        <ol className="flex items-center gap-2 text-xs sm:text-sm">
          {STEPS.map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-semibold ${i < current ? "bg-rose text-white" : i === current ? "bg-ink text-white" : "bg-cream text-ink/40"}`}>
                {i < current ? <Check size={14} /> : i + 1}
              </span>
              <span className={i === current ? "font-medium" : "text-ink/50"}>{step}</span>
              {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-ink/15 sm:w-10" />}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
