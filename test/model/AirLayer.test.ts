import { describe, expect, it } from "vitest";
import { AirLayer, type AirLayerInput } from "../../src/index.js";

describe("AirLayer", () => {
  it("answers with the given resistance", () => {
    expect(new AirLayer({ resistance: 0.625 }).thermalResistance()).toBe(0.625);
  });

  it.each([0, -1, NaN, "0.6", null, undefined])("rejects %s as a resistance", (resistance) => {
    expect(() => new AirLayer({ resistance } as AirLayerInput)).toThrow(RangeError);
  });
});
