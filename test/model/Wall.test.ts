import { describe, expect, it } from "vitest";
import {
  AirLayer,
  Door,
  EnvelopePart,
  Layer,
  Wall,
  Window,
  type WallInput,
} from "../../src/index.js";

const boundary = { temperatureFactor: 1, thermalBridgeSupplement: 0 };
const surfaces = { internalSurfaceCoefficient: 5, externalSurfaceCoefficient: 10 };
const masonry = { thickness: 0.12, conductivity: 0.6 };
const insulation = { thickness: 0.1, conductivity: 0.05 };
const layered = { grossArea: 120, layers: [masonry, insulation], ...surfaces, ...boundary };

describe("Wall U-value", () => {
  // Expected values: docs/specs/u-value.md, hand-worked example.
  it("adds up layers and both surfaces", () => {
    const wall = new Wall(layered);

    expect(wall.thermalResistance()).toBeCloseTo(2.5, 10);
    expect(wall.uFactor()).toBeCloseTo(0.4, 10);
  });

  it("counts an air layer by its given resistance", () => {
    const wall = new Wall({ ...layered, layers: [masonry, { resistance: 0.625 }, insulation] });

    expect(wall.layers.map((layer) => layer.constructor)).toEqual([Layer, AirLayer, Layer]);
    expect(wall.uFactor()).toBeCloseTo(0.32, 10);
  });

  it("leaves out the outer surface when its coefficient is omitted", () => {
    const groundContact = {
      grossArea: 120,
      layers: [masonry, insulation],
      internalSurfaceCoefficient: 5,
      ...boundary,
    };

    // 0.2 + 0.2 + 2, without 1/10
    expect(new Wall(groundContact).thermalResistance()).toBeCloseTo(2.4, 10);
  });

  it("treats undefined layer fields as absent", () => {
    const layers = [
      { ...masonry, resistance: undefined },
      { resistance: 0.625, thickness: undefined, conductivity: undefined },
      insulation,
    ];
    const wall = new Wall({ ...layered, layers } as unknown as WallInput);

    expect(wall.uFactor()).toBeCloseTo(0.32, 10);
  });

  it("uses a finished U-value as given", () => {
    const wall = new Wall({ grossArea: 120, uFactor: 0.8, ...boundary });

    expect(wall.uFactor()).toBe(0.8);
    expect(wall.thermalResistance()).toBeCloseTo(1.25, 10);
    expect(wall.layers).toEqual([]);
  });

  it("does not depend on the order of layers", () => {
    const reversed = new Wall({ ...layered, layers: [insulation, masonry] });

    expect(reversed.uFactor()).toBeCloseTo(new Wall(layered).uFactor(), 10);
  });

  it("falls when insulation gets thicker", () => {
    const thicker = new Wall({ ...layered, layers: [masonry, { ...insulation, thickness: 0.2 }] });

    expect(thicker.uFactor()).toBeLessThan(new Wall(layered).uFactor());
  });

  it.each([
    ["no layers", { ...layered, layers: [] }, "layers"],
    ["layers that are not a list", { ...layered, layers: "brick" }, "layers"],
    ["neither layers nor a U-value", { grossArea: 120, ...boundary }, "layers"],
    ["layers together with a U-value", { ...layered, uFactor: 0.4 }, "uFactor"],
    [
      "a surface coefficient with a U-value",
      { grossArea: 9, uFactor: 1, ...surfaces, ...boundary },
      "uFactor",
    ],
    ["a zero U-value", { grossArea: 120, uFactor: 0, ...boundary }, "uFactor"],
    [
      "no indoor coefficient",
      { ...layered, internalSurfaceCoefficient: undefined },
      "internalSurfaceCoefficient",
    ],
    [
      "an invalid outdoor coefficient",
      { ...layered, externalSurfaceCoefficient: null },
      "externalSurfaceCoefficient",
    ],
    [
      "a layer that is both solid and air",
      { ...layered, layers: [{ ...masonry, resistance: 0.2 }] },
      "resistance",
    ],
    ["an empty layer entry", { ...layered, layers: [masonry, null] }, "layers[1]"],
    ["a layer given as text", { ...layered, layers: ["brick"] }, "layers[0]"],
  ])("rejects %s", (_case, input, name) => {
    const create = () => new Wall(input as unknown as WallInput);

    expect(create).toThrow(RangeError);
    expect(create).toThrow(name);
  });
});

describe("Wall area", () => {
  const glazing = { area: 10, uFactor: 1.8, thermalBridgeSupplement: 0 };

  it("equals the gross area without openings", () => {
    expect(new Wall(layered).area()).toBe(120);
  });

  // Expected value: docs/specs/building-simplified.md, hand-worked example.
  it("is net of windows", () => {
    expect(new Wall({ ...layered, windows: [glazing, glazing] }).area()).toBe(100);
  });

  it("is net of windows and doors, which it creates", () => {
    const wall = new Wall({ ...layered, windows: [glazing], doors: [{ ...glazing, area: 2 }] });

    expect(wall.area()).toBe(108);
    expect(wall.windows[0]).toBeInstanceOf(Window);
    expect(wall.doors[0]).toBeInstanceOf(Door);
    expect(wall).toBeInstanceOf(EnvelopePart);
  });

  it("does not change the U-value of the wall itself", () => {
    const wall = new Wall({ ...layered, windows: [glazing] });

    expect(wall.uFactor()).toBeCloseTo(0.4, 10);
  });

  it.each([
    ["openings as large as the wall", { windows: [{ ...glazing, area: 120 }] }, "openings"],
    ["openings larger than the wall", { doors: [{ ...glazing, area: 121 }] }, "openings"],
    ["an invalid gross area", { grossArea: 0 }, "grossArea"],
    ["a net area next to the gross one", { area: 100 }, "area"],
    ["windows that are not a list", { windows: glazing }, "windows"],
    ["doors that are not a list", { doors: glazing }, "doors"],
    ["null instead of windows", { windows: null }, "windows"],
    ["an empty window entry", { windows: [glazing, null] }, "windows[1]"],
    ["an empty door entry", { doors: [null] }, "doors[0]"],
  ])("rejects %s", (_case, change, message) => {
    const create = () => new Wall({ ...layered, ...change } as unknown as WallInput);

    expect(create).toThrow(RangeError);
    expect(create).toThrow(message);
  });
});
