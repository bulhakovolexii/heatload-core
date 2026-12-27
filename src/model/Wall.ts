import Door, { type DoorInput } from "./Door.js";
import type EnvelopePart from "./EnvelopePart.js";
import OpaquePart, { type ConstructionInput } from "./OpaquePart.js";
import { requireArray, requireObject, requirePositive } from "./validation.js";
import Window, { type WindowInput } from "./Window.js";

export type WallInput = ConstructionInput & {
  /** Area by external dimensions, including windows and doors, m² */
  grossArea: number;
  /** Not accepted: the net area is derived from `grossArea` */
  area?: never;
  windows?: readonly WindowInput[];
  doors?: readonly DoorInput[];
};

/** A wall with its windows and doors. */
export default class Wall extends OpaquePart {
  readonly windows: readonly Window[];
  readonly doors: readonly Door[];

  constructor(inputData: WallInput) {
    super({ ...inputData, area: readGrossArea(inputData) });
    this.windows = createOpenings(inputData.windows, "windows", (input) => new Window(input));
    this.doors = createOpenings(inputData.doors, "doors", (input) => new Door(input));
    if (this.area() <= 0) {
      throw new RangeError("openings must be smaller than grossArea");
    }
  }

  /** Area net of windows and doors, m². Spec: docs/specs/building-simplified.md */
  override area(): number {
    const openings: readonly EnvelopePart[] = [...this.windows, ...this.doors];
    return openings.reduce((net, opening) => net - opening.area(), super.area());
  }
}

function readGrossArea(input: WallInput): number {
  if (input.area !== undefined) throw new RangeError("a wall takes grossArea, not area");
  return requirePositive(input.grossArea, "grossArea");
}

function createOpenings<Input, Opening>(
  inputs: readonly Input[] = [],
  name: string,
  create: (input: Input) => Opening,
): readonly Opening[] {
  return requireArray(inputs, name).map((input, i) =>
    create(requireObject(input, `${name}[${String(i)}]`)),
  );
}
