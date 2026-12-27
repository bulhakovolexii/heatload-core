import EnvelopePart, { type EnvelopePartInput } from "./EnvelopePart.js";
import { requirePositive } from "./validation.js";

export interface WindowInput extends EnvelopePartInput {
  /** Thermal transmittance, W/(m²·K) */
  uFactor: number;
}

/** A window or a glazed door. Its U-value is always given. */
export default class Window extends EnvelopePart {
  private readonly givenUFactor: number;

  constructor(inputData: WindowInput) {
    super(inputData);
    this.givenUFactor = requirePositive(inputData.uFactor, "uFactor");
  }

  /** Thermal transmittance, W/(m²·K). Spec: docs/specs/building-simplified.md */
  override uFactor(): number {
    return this.givenUFactor;
  }
}
