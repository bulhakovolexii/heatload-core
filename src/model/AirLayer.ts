import { requirePositive } from "./validation.js";

export interface AirLayerInput {
  /** Thermal resistance of the closed air layer, m²·K/W */
  resistance: number;
}

/** A closed air layer of an opaque envelope part, with a given resistance. */
export default class AirLayer {
  readonly resistance: number;

  constructor(inputData: AirLayerInput) {
    this.resistance = requirePositive(inputData.resistance, "resistance");
  }

  /** Thermal resistance, m²·K/W. Spec: docs/specs/u-value.md */
  thermalResistance(): number {
    return this.resistance;
  }
}
