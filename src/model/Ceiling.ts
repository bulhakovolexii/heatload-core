import OpaquePart, { type OpaquePartInput } from "./OpaquePart.js";

export type CeilingInput = OpaquePartInput;

/** The top boundary of the heated volume, under an attic or a flat roof. */
export default class Ceiling extends OpaquePart {}
