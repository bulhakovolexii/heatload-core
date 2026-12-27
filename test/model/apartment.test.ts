import { describe, expect, it } from "vitest";
import { Building, type BuildingInput } from "../../src/index.js";

// Inputs and expected values: docs/specs/building-simplified.md, apartment example.
const ceiling = { area: 50, uFactor: 1.8, temperatureFactor: 0 };
const apartment: BuildingInput = {
  internalTemperature: 20,
  externalTemperature: -10,
  volume: 150,
  airChangeRate: 0.4,
  thermalBridgeSupplement: 0.2,
  walls: [
    { grossArea: 30, uFactor: 0.8, temperatureFactor: 1, windows: [{ area: 5, uFactor: 1.8 }] },
    { grossArea: 12, uFactor: 1.8, temperatureFactor: 0.5, doors: [{ area: 2, uFactor: 1.8 }] },
  ],
  floors: [{ area: 50, uFactor: 0.8, temperatureFactor: 0.4 }],
  ceilings: [ceiling],
};

describe("Apartment as a small building", () => {
  it("matches the hand-worked example", () => {
    const building = new Building(apartment);

    expect(building.heatTransferCoefficient()).toBeCloseTo(67, 9);
    expect(building.transmissionHeatLoss()).toBeCloseTo(2010, 9);
    expect(building.ventilationHeatLoss()).toBeCloseTo(612, 9);
    expect(building.designHeatLoad()).toBeCloseTo(2622, 9);
  });

  it("loses nothing to a heated neighbour, whether the part is listed or not", () => {
    const listed = new Building(apartment);
    const leftOut = new Building({ ...apartment, ceilings: [] });

    expect(listed.heatLossBreakdown().ceilings).toBe(0);
    expect(leftOut.designHeatLoad()).toBeCloseTo(listed.designHeatLoad(), 9);
  });

  it("counts an entrance door with the factor of the stairwell wall", () => {
    // 2 · (1.8 + 0.2) · 0.5 · 30
    expect(new Building(apartment).heatLossBreakdown().doors).toBeCloseTo(60, 9);
  });

  it("needs more heat when the neighbour is taken as unheated", () => {
    const building = new Building({
      ...apartment,
      ceilings: [{ ...ceiling, temperatureFactor: 0.5 }],
    });

    expect(building.designHeatLoad()).toBeCloseTo(4122, 9);
  });
});
