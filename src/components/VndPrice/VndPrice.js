import { useEffect } from "react";
import useFxStore, { toVnd } from "../../util/zustandFx";

export default function VndPrice({ usd, className = "text-xs text-ink/50" }) {
  const { vnd, load } = useFxStore();
  useEffect(() => {
    load();
  }, [load]);
  if (!vnd || !(usd > 0)) return null;
  return <span className={className} title="Estimate at today's exchange rate. You pay in USD.">≈ {toVnd(usd, vnd)}</span>;
}
