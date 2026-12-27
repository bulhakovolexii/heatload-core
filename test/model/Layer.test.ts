import { describe, expect, it } from "vitest";
import { Layer, type LayerInput } from "../../src/index.js";

describe("Layer", () => {
  it("divides thickness by conductivity", () => {
    const layer = new Layer({ thickness: 0.2, conductivity: 0.5 });

    expect(layer.thermalResistance()).toBeCloseTo(0.4, 10);
  });

  it.each([0, -1, NaN, Infinity, "0.2", undefined])("rejects %s as a thickness", (thickness) => {
    const input = { thickness, conductivity: 0.5 } as LayerInput;

    expect(() => new Layer(input)).toThrow(RangeError);
  });

  it.each([0, -1, NaN, "0.5", undefined])("rejects %s as a conductivity", (conductivity) => {
    const input = { thickness: 0.2, conductivity } as LayerInput;

    expect(() => new Layer(input)).toThrow("conductivity");
  });

  it("shows that a number was given as text", () => {
    const input = { thickness: "0.2", conductivity: 0.5 } as unknown as LayerInput;

    expect(() => new Layer(input)).toThrow('got "0.2"');
  });
});
