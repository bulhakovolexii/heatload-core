import Door, { type DoorInput } from "./Door.js";
import type EnvelopePart from "./EnvelopePart.js";
import type { EnvelopePartInput } from "./EnvelopePart.js";
import OpaquePart, { type ConstructionInput } from "./OpaquePart.js";
import { requireArray, requireObject, requirePositive } from "./validation.js";
import Window, { type WindowInput } from "./Window.js";

/** A window or door of a wall. Takes an omitted temperature factor from the wall. */
export type OpeningInput = Omit<WindowInput & DoorInput, "temperatureFactor"> &
  Partial<Pick<EnvelopePartInput, "temperatureFactor">>;

export type WallInput = ConstructionInput &
  Pick<EnvelopePartInput, "temperatureFactor" | "thermalBridgeSupplement"> & {
    /** Area by external dimensions, including windows and doors, m² */
    grossArea: number;
    /** Not accepted: the net area is derived from `grossArea` */
    area?: never;
    windows?: readonly OpeningInput[];
    doors?: readonly OpeningInput[];
  };

/** A wall with its windows and doors. */
export default class Wall extends OpaquePart {
  readonly windows: readonly Window[];
  readonly doors: readonly Door[];

  constructor(inputData: WallInput) {
    super({ ...inputData, area: readGrossArea(inputData) });
    this.windows = this.createOpenings(inputData.windows, "windows", (input) => new Window(input));
    this.doors = this.createOpenings(inputData.doors, "doors", (input) => new Door(input));
    if (this.area() <= 0) {
      throw new RangeError("openings must be smaller than grossArea");
    }
  }

  /** Area net of windows and doors, m². Spec: docs/specs/building-simplified.md */
  override area(): number {
    return this.openings().reduce((net, opening) => net - opening.area(), super.area());
  }

  /** Heat transfer coefficient of the wall with its openings, W/K. Spec: docs/specs/building-simplified.md */
  override heatTransferCoefficient(): number {
    return this.openings().reduce(
      (sum, opening) => sum + opening.heatTransferCoefficient(),
      this.opaqueHeatTransferCoefficient(),
    );
  }

  /** Heat transfer coefficient without windows and doors, W/K. Spec: docs/specs/building-simplified.md */
  opaqueHeatTransferCoefficient(): number {
    return super.heatTransferCoefficient();
  }

  private openings(): readonly EnvelopePart[] {
    return [...this.windows, ...this.doors];
  }

  private createOpenings<Opening>(
    inputs: readonly OpeningInput[] = [],
    name: string,
    create: (input: WindowInput & DoorInput) => Opening,
  ): readonly Opening[] {
    return requireArray(inputs, name).map((input, i) => {
      const { temperatureFactor = this.temperatureFactor() } = requireObject(
        input,
        `${name}[${String(i)}]`,
      );
      return create({ ...input, temperatureFactor });
    });
  }
}

function readGrossArea(input: WallInput): number {
  if (input.area !== undefined) throw new RangeError("a wall takes grossArea, not area");
  return requirePositive(input.grossArea, "grossArea");
}
