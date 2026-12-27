import { describe, expect, it } from "vitest";
import { Door, type DoorInput } from "../../src/index.js";

const boundary = { temperatureFactor: 1, thermalBridgeSupplement: 0 };

describe("Door", () => {
  it("answers with its area and U-value", () => {
    const part = new Door({ area: 2, uFactor: 1.8, ...boundary });

    expect(part.area()).toBe(2);
    expect(part.uFactor()).toBe(1.8);
  });

  it.each([
    ["area", { area: 0, uFactor: 1.8 }],
    ["uFactor", { area: 2, uFactor: -1 }],
    ["uFactor", { area: 2 }],
  ])("names %s when it is invalid", (name, input) => {
    expect(() => new Door({ ...boundary, ...input } as DoorInput)).toThrow(name);
  });
});
