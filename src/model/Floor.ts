import OpaquePart, { type OpaquePartInput } from "./OpaquePart.js";
import { rejectOpenings } from "./validation.js";

export type FloorInput = OpaquePartInput & {
  /** Not accepted: pass separate windows to the building */
  windows?: never;
  /** Not accepted */
  doors?: never;
};

/** The lowest boundary of the heated volume, over the ground, a basement or outdoor air. */
export default class Floor extends OpaquePart {
  constructor(inputData: FloorInput) {
    super(inputData);
    rejectOpenings(inputData, ["windows", "doors"], "a floor");
  }
}
