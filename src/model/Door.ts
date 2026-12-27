import EnvelopePart, { type EnvelopePartInput } from "./EnvelopePart.js";
import { requirePositive } from "./validation.js";

export interface DoorInput extends EnvelopePartInput {
  /** Thermal transmittance, W/(m²·K) */
  uFactor: number;
}

/** An opaque door. Its U-value is always given. */
export default class Door extends EnvelopePart {
  private readonly givenUFactor: number;

  constructor(inputData: DoorInput) {
    super(inputData);
    this.givenUFactor = requirePositive(inputData.uFactor, "uFactor");
  }

  /** Thermal transmittance, W/(m²·K). Spec: docs/specs/building-simplified.md */
  override uFactor(): number {
    return this.givenUFactor;
  }
}
