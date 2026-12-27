import { describe, expect, it } from "vitest";
import {
  Ceiling,
  Door,
  Floor,
  Wall,
  Window,
  type FloorInput,
  type WallInput,
} from "../../src/index.js";

// Inputs and expected values: docs/specs/building-simplified.md, hand-worked example.
const outdoor = { temperatureFactor: 1, thermalBridgeSupplement: 0.2 };
const floor = { area: 50, uFactor: 0.6, temperatureFactor: 0.4, thermalBridgeSupplement: 0.2 };
const wall = { grossArea: 120, uFactor: 0.8, ...outdoor };
const glazing = { area: 20, uFactor: 1.8 };
const opening = { ...glazing, thermalBridgeSupplement: 0.2 };

describe("heatTransferCoefficient", () => {
  it.each([
    ["window", new Window({ ...glazing, ...outdoor }), 40],
    ["door", new Door({ ...glazing, ...outdoor }), 40],
    ["floor", new Floor(floor), 16],
    [
      "ceiling",
      new Ceiling({ area: 50, uFactor: 0.3, temperatureFactor: 0.8, thermalBridgeSupplement: 0.2 }),
      20,
    ],
  ])("of a %s combines area, U-value, supplement and factor", (_name, part, expected) => {
    expect(part.heatTransferCoefficient()).toBeCloseTo(expected, 10);
  });

  it("drops the flat supplement when it is 0", () => {
    const part = new Floor({ ...floor, thermalBridgeSupplement: 0 });

    expect(part.heatTransferCoefficient()).toBeCloseTo(12, 10);
  });

  it("is zero when no temperature difference acts on the part", () => {
    expect(new Floor({ ...floor, temperatureFactor: 0 }).heatTransferCoefficient()).toBe(0);
  });

  it("uses the U-value found from layers", () => {
    const part = new Floor({
      area: 50,
      layers: [
        { thickness: 0.12, conductivity: 0.6 },
        { thickness: 0.1, conductivity: 0.05 },
      ],
      internalSurfaceCoefficient: 5,
      externalSurfaceCoefficient: 10,
      temperatureFactor: 0.5,
      thermalBridgeSupplement: 0.2,
    });

    // 50 · (0.4 + 0.2) · 0.5
    expect(part.heatTransferCoefficient()).toBeCloseTo(15, 10);
  });

  it("of a wall includes its openings", () => {
    // Walls 100 + windows 40
    expect(new Wall({ ...wall, windows: [opening] }).heatTransferCoefficient()).toBeCloseTo(
      140,
      10,
    );
  });

  it("lets openings inherit the temperature factor of the wall", () => {
    const [window] = new Wall({ ...wall, temperatureFactor: 0.5, windows: [opening] }).windows;

    expect(window?.temperatureFactor()).toBe(0.5);
    expect(window?.heatTransferCoefficient()).toBeCloseTo(20, 10);
  });

  it("lets an opening have its own temperature factor", () => {
    const door = { ...glazing, temperatureFactor: 0.5, thermalBridgeSupplement: 0 };

    // 20 · 1.8 · 0.5
    const [created] = new Wall({ ...wall, doors: [door] }).doors;
    expect(created?.heatTransferCoefficient()).toBeCloseTo(18, 10);
  });

  it.each([
    ["temperatureFactor", [-0.1, 1.1, NaN, "1", null, undefined]],
    ["thermalBridgeSupplement", [-0.1, NaN, Infinity, "0", null, undefined]],
  ])("rejects an invalid %s", (name, values) => {
    for (const value of values) {
      const create = () => new Floor({ ...floor, [name]: value } as unknown as FloorInput);

      expect(create).toThrow(RangeError);
      expect(create).toThrow(name);
    }
  });

  it("does not hand the supplement of the wall down to an opening", () => {
    const input = { ...wall, windows: [glazing] };

    expect(() => new Wall(input as unknown as WallInput)).toThrow("thermalBridgeSupplement");
  });

  it("rejects an invalid factor of an opening instead of inheriting", () => {
    const input = { ...wall, windows: [{ ...opening, temperatureFactor: null }] };

    expect(() => new Wall(input as unknown as WallInput)).toThrow("temperatureFactor");
  });
});
