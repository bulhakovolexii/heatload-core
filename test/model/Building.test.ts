import { describe, expect, it } from "vitest";
import { Building, type BuildingInput } from "../../src/index.js";

// Inputs and expected values: docs/specs/building-simplified.md, hand-worked example.
const floor = { area: 50, uFactor: 0.6, temperatureFactor: 0.4 };
const example: BuildingInput = {
  internalTemperature: 20,
  externalTemperature: -10,
  volume: 250,
  airChangeRate: 0.4,
  thermalBridgeSupplement: 0.2,
  walls: [
    { grossArea: 120, uFactor: 0.8, temperatureFactor: 1, windows: [{ area: 20, uFactor: 1.8 }] },
  ],
  ceilings: [{ area: 50, uFactor: 0.3, temperatureFactor: 0.8 }],
  floors: [floor],
};

describe("Building heat load", () => {
  it("matches the hand-worked example at each step", () => {
    const building = new Building(example);

    expect(building.heatTransferCoefficient()).toBeCloseTo(176, 9);
    expect(building.transmissionHeatLoss()).toBeCloseTo(5280, 9);
    expect(building.ventilationHeatLoss()).toBeCloseTo(1020, 9);
    expect(building.designHeatLoad()).toBeCloseTo(6300, 9);
  });

  it("lets a part replace the supplement of the building", () => {
    const building = new Building({
      ...example,
      floors: [{ ...floor, thermalBridgeSupplement: 0 }],
    });

    expect(building.transmissionHeatLoss()).toBeCloseTo(5160, 9);
    expect(building.designHeatLoad()).toBeCloseTo(6180, 9);
  });

  it("gives openings the supplement of the building, not of their wall", () => {
    const glazing = { area: 20, uFactor: 1.8 };
    const wall = { grossArea: 120, uFactor: 1, temperatureFactor: 1, thermalBridgeSupplement: 0 };
    const breakdown = new Building({
      ...example,
      walls: [{ ...wall, windows: [glazing], doors: [{ ...glazing, thermalBridgeSupplement: 0 }] }],
    }).heatLossBreakdown();

    // 80 · 1 · 30, 20 · (1.8 + 0.2) · 30 and 20 · 1.8 · 30
    expect(breakdown.walls).toBeCloseTo(2400, 9);
    expect(breakdown.windows).toBeCloseTo(1200, 9);
    expect(breakdown.doors).toBeCloseTo(1080, 9);
  });

  it("breaks the load down by kind of part, with openings apart from walls", () => {
    const breakdown = new Building(example).heatLossBreakdown();

    // Coefficients 100, 40, 16 and 20 W/K times 30 K
    expect(breakdown.walls).toBeCloseTo(3000, 9);
    expect(breakdown.windows).toBeCloseTo(1200, 9);
    expect(breakdown.doors).toBe(0);
    expect(breakdown.floors).toBeCloseTo(480, 9);
    expect(breakdown.ceilings).toBeCloseTo(600, 9);
    expect(breakdown.ventilation).toBeCloseTo(1020, 9);
  });

  it("has a breakdown that adds up to the load, with doors and separate windows", () => {
    const building = new Building({
      ...example,
      walls: [
        { grossArea: 9, uFactor: 1, temperatureFactor: 1, doors: [{ area: 2, uFactor: 1.8 }] },
      ],
      windows: [{ area: 3, uFactor: 1.8, temperatureFactor: 1 }],
    });
    const breakdown = building.heatLossBreakdown();
    const sum = Object.values(breakdown).reduce((total, loss) => total + loss, 0);

    // 2 · (1.8 + 0.2) · 30 and 3 · (1.8 + 0.2) · 30
    expect(breakdown.doors).toBeCloseTo(120, 9);
    expect(breakdown.windows).toBeCloseTo(180, 9);
    expect(sum).toBeCloseTo(building.designHeatLoad(), 9);
  });

  it("gives the same result for input that went through JSON", () => {
    const copy = JSON.parse(JSON.stringify(example)) as BuildingInput;

    expect(new Building(copy).designHeatLoad()).toBeCloseTo(6300, 9);
  });

  it("grows when it is colder outside", () => {
    const colder = new Building({ ...example, externalTemperature: -20 });

    expect(colder.designHeatLoad()).toBeGreaterThan(new Building(example).designHeatLoad());
  });

  it("never grows with better insulation", () => {
    const insulated = new Building({ ...example, floors: [{ ...floor, uFactor: 0.2 }] });

    expect(insulated.designHeatLoad()).toBeLessThan(new Building(example).designHeatLoad());
  });
});

describe("Building input", () => {
  it.each([
    ["internalTemperature", { internalTemperature: "20" }],
    ["externalTemperature", { externalTemperature: NaN }],
    ["externalTemperature", { externalTemperature: undefined }],
    ["internalTemperature", { externalTemperature: 20 }],
    ["internalTemperature", { externalTemperature: 25 }],
    ["volume", { volume: 0 }],
    ["airChangeRate", { airChangeRate: 0 }],
    ["thermalBridgeSupplement", { thermalBridgeSupplement: undefined }],
    ["thermalBridgeSupplement", { thermalBridgeSupplement: -0.1 }],
    ["thermalBridgeSupplement", { floors: [{ ...floor, thermalBridgeSupplement: null }] }],
    ["temperatureFactor", { floors: [{ area: 50, uFactor: 0.6 }] }],
    ["walls", { walls: { grossArea: 9 } }],
    ["floors[1]", { floors: [floor, null] }],
    ["windows", { ceilings: [{ ...floor, windows: [{ area: 2, uFactor: 1.8 }] }] }],
    ["doors", { floors: [{ ...floor, doors: [] }] }],
    ["doors", { doors: [{ area: 2, uFactor: 1.8, temperatureFactor: 1 }] }],
    ["walls[0].windows", { walls: [{ grossArea: 9, uFactor: 1, windows: {} }] }],
    ["walls[0].doors[0]", { walls: [{ grossArea: 9, uFactor: 1, doors: [null] }] }],
    ["at least one", { walls: [], floors: undefined, ceilings: [] }],
  ])("names %s when rejecting %j", (message, change) => {
    const create = () => new Building({ ...example, ...change } as unknown as BuildingInput);

    expect(create).toThrow(RangeError);
    expect(create).toThrow(message);
  });
});
