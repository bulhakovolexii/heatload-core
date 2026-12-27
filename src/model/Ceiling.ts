import OpaquePart, { type OpaquePartInput } from "./OpaquePart.js";
import { rejectOpenings } from "./validation.js";

export type CeilingInput = OpaquePartInput & {
  /** Not accepted: pass separate windows to the building */
  windows?: never;
  /** Not accepted */
  doors?: never;
};

/** The top boundary of the heated volume, under an attic or a flat roof. */
export default class Ceiling extends OpaquePart {
  constructor(inputData: CeilingInput) {
    super(inputData);
    rejectOpenings(inputData, ["windows", "doors"], "a ceiling");
  }
}
