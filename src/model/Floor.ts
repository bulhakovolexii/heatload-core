import OpaquePart, { type OpaquePartInput } from "./OpaquePart.js";

export type FloorInput = OpaquePartInput;

/** The lowest boundary of the heated volume, over the ground, a basement or outdoor air. */
export default class Floor extends OpaquePart {}
