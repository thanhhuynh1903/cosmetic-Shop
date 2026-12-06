export default function ColorPicker({ colors = [], selectedColor, onColorSelect }) {
  if (!colors.length) return null;
  const selected = colors.find((c) => c.hex_value === selectedColor);
  return (
    <fieldset>
      <legend className="mb-3 text-sm">
        Shade: <span className="font-medium">{selected?.colour_name || "Choose a shade"}</span>
        <span className="ml-2 text-ink/40">({colors.length})</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {colors.map((c) => (
          <button
            type="button"
            key={c.hex_value + c.colour_name}
            title={c.colour_name}
            aria-label={c.colour_name || c.hex_value}
            aria-pressed={selectedColor === c.hex_value}
            onClick={() => onColorSelect(c.hex_value)}
            className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-cream transition hover:scale-110 ${selectedColor === c.hex_value ? "ring-2 ring-ink" : "ring-1 ring-ink/10"}`}
            style={{ backgroundColor: c.hex_value }}
          />
        ))}
      </div>
    </fieldset>
  );
}
