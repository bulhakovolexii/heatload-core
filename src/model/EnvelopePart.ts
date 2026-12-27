import { requirePositive } from "./validation.js";

export interface EnvelopePartInput {
  /** Area by external dimensions, net of openings listed as parts themselves, m² */
  area: number;
}

/** A part of the boundary of the heated volume. */
export default abstract class EnvelopePart {
  /** Area as given, before a wall subtracts its openings, m² */
  protected readonly givenArea: number;

  constructor(inputData: EnvelopePartInput) {
    this.givenArea = requirePositive(inputData.area, "area");
  }

  /** Area by external dimensions, m². Spec: docs/specs/building-simplified.md */
  area(): number {
    return this.givenArea;
  }

  /** Thermal transmittance, W/(m²·K). Spec: docs/specs/building-simplified.md */
  abstract uFactor(): number;
}
