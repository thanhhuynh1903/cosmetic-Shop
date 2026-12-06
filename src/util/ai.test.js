import { parseJSON } from "./hf";
import { closestShade } from "./makeupApi";

test("parseJSON extracts JSON from noisy model output", () => {
  expect(parseJSON('<think>hmm {x}</think>Sure!\n```json\n{"a": 1, "b": {"c": 2}}\n```')).toEqual({ a: 1, b: { c: 2 } });
  expect(() => parseJSON("no json here")).toThrow();
});

test("closestShade picks the nearest hex and skips bad values", () => {
  const product = {
    product_colors: [
      { hex_value: "#FF0000", colour_name: "Red" },
      { hex_value: "#C8A0A0, #000", colour_name: "Dusty" },
      { hex_value: "oops", colour_name: "Broken" },
    ],
  };
  expect(closestShade(product, "#cc9999").colour_name).toBe("Dusty");
  expect(closestShade(product, "#ee1111").colour_name).toBe("Red");
  expect(closestShade({ product_colors: [] }, "#fff000")).toBeNull();
  expect(closestShade(product, "not-a-color")).toBeNull();
});
