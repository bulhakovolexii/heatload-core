import Ceiling, { type CeilingInput } from "./Ceiling.js";
import type EnvelopePart from "./EnvelopePart.js";
import Floor, { type FloorInput } from "./Floor.js";
import {
  rejectOpenings,
  requireArray,
  requireFinite,
  requireNonNegative,
  requireObject,
  requirePositive,
} from "./validation.js";
import Wall, { type OpeningInput, type WallInput } from "./Wall.js";
import Window, { type WindowInput } from "./Window.js";

/** Input of a part that takes an omitted thermal bridge supplement from the building. */
export type BuildingPartInput<Input> = Input extends unknown
  ? Omit<Input, "thermalBridgeSupplement"> & { thermalBridgeSupplement?: number }
  : never;

/** Input of a wall. Its openings also take an omitted supplement from the building. */
export type BuildingWallInput = BuildingPartInput<WithoutOpenings<WallInput>> & {
  windows?: readonly BuildingPartInput<OpeningInput>[];
  doors?: readonly BuildingPartInput<OpeningInput>[];
};

type WithoutOpenings<Input> = Input extends unknown ? Omit<Input, "windows" | "doors"> : never;

/** At least one envelope part is required. */
export interface BuildingInput {
  /** Design indoor temperature of the whole building, °C */
  internalTemperature: number;
  /** Reference outdoor design temperature without a time-constant correction, °C */
  externalTemperature: number;
  /** Indoor air volume by internal dimensions, m³ */
  volume: number;
  /** Air change rate, h⁻¹ */
  airChangeRate: number;
  /** Flat addition to every U-value for thermal bridges, W/(m²·K) */
  thermalBridgeSupplement: number;
  walls?: readonly BuildingWallInput[];
  floors?: readonly BuildingPartInput<FloorInput>[];
  ceilings?: readonly BuildingPartInput<CeilingInput>[];
  /** Windows outside any wall, e.g. roof windows. Exclude their area from the ceiling. */
  windows?: readonly BuildingPartInput<WindowInput>[];
  /** Not accepted: a door belongs to a wall */
  doors?: never;
}

/** Design heat losses, W. They add up to the design heat load. */
export interface HeatLossBreakdown {
  /** Walls without their windows and doors */
  walls: number;
  windows: number;
  doors: number;
  floors: number;
  ceilings: number;
  ventilation: number;
}

/**
 * Design heat load of a whole building by the simplified method.
 *
 * Valid only for existing residential or similar buildings with natural
 * ventilation. It does not replace the standard method when both the heat
 * source and the emitters are renewed. Hot water, reheating after a setback and
 * mechanical ventilation are not included. The model cannot check these limits, so
 * the caller must tell the user. Using it for an apartment is an extension of
 * the method.
 *
 * Spec: docs/specs/building-simplified.md
 */
export default class Building {
  /** Heat capacity of air per unit volume, Wh/(m³·K) */
  static readonly airHeatCapacity = 0.34;

  readonly internalTemperature: number;
  readonly externalTemperature: number;
  readonly volume: number;
  readonly airChangeRate: number;
  readonly thermalBridgeSupplement: number;
  readonly walls: readonly Wall[];
  readonly floors: readonly Floor[];
  readonly ceilings: readonly Ceiling[];
  /** Windows outside any wall */
  readonly windows: readonly Window[];

  constructor(inputData: BuildingInput) {
    rejectOpenings(inputData, ["doors"], "a building");
    this.internalTemperature = requireFinite(inputData.internalTemperature, "internalTemperature");
    this.externalTemperature = requireFinite(inputData.externalTemperature, "externalTemperature");
    if (this.internalTemperature <= this.externalTemperature) {
      throw new RangeError("internalTemperature must be above externalTemperature");
    }
    this.volume = requirePositive(inputData.volume, "volume");
    this.airChangeRate = requirePositive(inputData.airChangeRate, "airChangeRate");
    this.thermalBridgeSupplement = requireNonNegative(
      inputData.thermalBridgeSupplement,
      "thermalBridgeSupplement",
    );
    this.walls = this.createWalls(inputData.walls);
    this.floors = this.createParts<FloorInput, Floor>(inputData.floors, "floors", Floor);
    this.ceilings = this.createParts<CeilingInput, Ceiling>(
      inputData.ceilings,
      "ceilings",
      Ceiling,
    );
    this.windows = this.createParts<WindowInput, Window>(inputData.windows, "windows", Window);
    if (this.parts().length === 0) {
      throw new RangeError("a building must have at least one envelope part");
    }
  }

  /** Design indoor-outdoor temperature difference, K. Spec: docs/specs/building-simplified.md */
  temperatureDifference(): number {
    return this.internalTemperature - this.externalTemperature;
  }

  /** Heat transfer coefficient of the envelope, W/K. Spec: docs/specs/building-simplified.md */
  heatTransferCoefficient(): number {
    return sumCoefficients(this.parts());
  }

  /** Design transmission heat loss, W. Spec: docs/specs/building-simplified.md */
  transmissionHeatLoss(): number {
    return this.heatTransferCoefficient() * this.temperatureDifference();
  }

  /** Design ventilation heat loss, W. Spec: docs/specs/building-simplified.md */
  ventilationHeatLoss(): number {
    return (
      this.volume * this.airChangeRate * Building.airHeatCapacity * this.temperatureDifference()
    );
  }

  /** Design heat load without reheating after a setback, W. Spec: docs/specs/building-simplified.md */
  designHeatLoad(): number {
    return this.transmissionHeatLoss() + this.ventilationHeatLoss();
  }

  /** Design heat load split by kind of part, W. Spec: docs/specs/building-simplified.md */
  heatLossBreakdown(): HeatLossBreakdown {
    const difference = this.temperatureDifference();
    const windows = [...this.windows, ...this.walls.flatMap((wall) => wall.windows)];
    const doors = this.walls.flatMap((wall) => wall.doors);
    const walls = this.walls.reduce((sum, wall) => sum + wall.opaqueHeatTransferCoefficient(), 0);
    return {
      walls: walls * difference,
      windows: sumCoefficients(windows) * difference,
      doors: sumCoefficients(doors) * difference,
      floors: sumCoefficients(this.floors) * difference,
      ceilings: sumCoefficients(this.ceilings) * difference,
      ventilation: this.ventilationHeatLoss(),
    };
  }

  private parts(): readonly EnvelopePart[] {
    return [...this.walls, ...this.floors, ...this.ceilings, ...this.windows];
  }

  private createWalls(inputs: readonly BuildingWallInput[] = []): readonly Wall[] {
    return this.withSupplement<BuildingWallInput>(inputs, "walls").map((input, i) => {
      const { windows = [], doors = [] } = input;
      return new Wall({
        ...input,
        windows: this.withSupplement(windows, `walls[${String(i)}].windows`),
        doors: this.withSupplement(doors, `walls[${String(i)}].doors`),
      } as WallInput);
    });
  }

  private createParts<Input, Part>(
    inputs: readonly BuildingPartInput<Input>[] = [],
    name: string,
    PartClass: new (input: Input) => Part,
  ): readonly Part[] {
    return this.withSupplement(inputs, name).map((input) => new PartClass(input as Input));
  }

  /** Fills in the supplement of the building where a part has none of its own. */
  private withSupplement<Input extends { thermalBridgeSupplement?: number }>(
    inputs: readonly Input[],
    name: string,
  ): readonly (Input & { thermalBridgeSupplement: number })[] {
    return requireArray(inputs, name).map((input, i) => {
      const { thermalBridgeSupplement = this.thermalBridgeSupplement } = requireObject(
        input,
        `${name}[${String(i)}]`,
      );
      return { ...input, thermalBridgeSupplement };
    });
  }
}

function sumCoefficients(parts: readonly EnvelopePart[]): number {
  return parts.reduce((sum, part) => sum + part.heatTransferCoefficient(), 0);
}
