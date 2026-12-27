import { requireFraction, requireNonNegative, requirePositive } from "./validation.js";

export interface EnvelopePartInput {
  /** Area by external dimensions, net of openings listed as parts themselves, m² */
  area: number;
  /** Share of the indoor-outdoor temperature difference that acts on the part, 0 to 1 */
  temperatureFactor: number;
  /** Flat addition to the U-value for thermal bridges, W/(m²·K). 0 if the U-value includes them. */
  thermalBridgeSupplement: number;
}

/** A part of the boundary of the heated volume. */
export default abstract class EnvelopePart {
  /** Area as given, before a wall subtracts its openings, m² */
  protected readonly givenArea: number;
  private readonly givenTemperatureFactor: number;
  private readonly givenThermalBridgeSupplement: number;

  constructor(inputData: EnvelopePartInput) {
    this.givenArea = requirePositive(inputData.area, "area");
    this.givenTemperatureFactor = requireFraction(inputData.temperatureFactor, "temperatureFactor");
    this.givenThermalBridgeSupplement = requireNonNegative(
      inputData.thermalBridgeSupplement,
      "thermalBridgeSupplement",
    );
  }

  /** Area by external dimensions, m². Spec: docs/specs/building-simplified.md */
  area(): number {
    return this.givenArea;
  }

  /** Thermal transmittance, W/(m²·K). Spec: docs/specs/building-simplified.md */
  abstract uFactor(): number;

  /** Temperature factor, dimensionless. Spec: docs/specs/building-simplified.md */
  temperatureFactor(): number {
    return this.givenTemperatureFactor;
  }

  /** Thermal bridge supplement, W/(m²·K). Spec: docs/specs/building-simplified.md */
  thermalBridgeSupplement(): number {
    return this.givenThermalBridgeSupplement;
  }

  /**
   * Heat transfer coefficient, referred to the indoor-outdoor temperature
   * difference, W/K. Spec: docs/specs/building-simplified.md
   */
  heatTransferCoefficient(): number {
    return (
      this.area() * (this.uFactor() + this.thermalBridgeSupplement()) * this.temperatureFactor()
    );
  }
}
