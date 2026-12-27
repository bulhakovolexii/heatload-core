import { requirePositive } from "./validation.js";

export interface LayerInput {
  /** Layer thickness, m */
  thickness: number;
  /** Design thermal conductivity, W/(m·K) */
  conductivity: number;
}

/** One homogeneous layer of an opaque envelope part. */
export default class Layer {
  readonly thickness: number;
  readonly conductivity: number;

  constructor(inputData: LayerInput) {
    this.thickness = requirePositive(inputData.thickness, "thickness");
    this.conductivity = requirePositive(inputData.conductivity, "conductivity");
  }

  /** Thermal resistance, m²·K/W. Spec: docs/specs/u-value.md */
  thermalResistance(): number {
    return this.thickness / this.conductivity;
  }
}
