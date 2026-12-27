import AirLayer, { type AirLayerInput } from "./AirLayer.js";
import EnvelopePart, { type EnvelopePartInput } from "./EnvelopePart.js";
import Layer, { type LayerInput } from "./Layer.js";
import { requireArray, requireObject, requirePositive } from "./validation.js";

/** A construction described by its layers. */
export interface LayeredConstructionInput {
  /** Solid and closed air layers, from inside to outside */
  layers: readonly (LayerInput | AirLayerInput)[];
  /** Heat transfer coefficient of the indoor surface, W/(m²·K) */
  internalSurfaceCoefficient: number;
  /** Heat transfer coefficient of the other surface, W/(m²·K). Omit only for ground contact. */
  externalSurfaceCoefficient?: number;
  uFactor?: never;
}

/** A construction with a finished U-value. */
export interface GivenConstructionInput {
  /** Thermal transmittance, W/(m²·K) */
  uFactor: number;
  layers?: never;
  internalSurfaceCoefficient?: never;
  externalSurfaceCoefficient?: never;
}

export type ConstructionInput = LayeredConstructionInput | GivenConstructionInput;
export type OpaquePartInput = EnvelopePartInput & ConstructionInput;

/** An envelope part made of layers, or one with a finished U-value. */
export default abstract class OpaquePart extends EnvelopePart {
  /** From inside to outside. Empty if the U-value was given. */
  readonly layers: readonly (Layer | AirLayer)[];
  private readonly givenUFactor: number | undefined;
  private readonly surfaceCoefficients: readonly number[];

  constructor(inputData: OpaquePartInput) {
    super(inputData);
    if (inputData.uFactor === undefined) {
      this.layers = createLayers(inputData.layers);
      this.surfaceCoefficients = readSurfaceCoefficients(inputData);
    } else {
      rejectLayeredInput(inputData);
      this.givenUFactor = requirePositive(inputData.uFactor, "uFactor");
      this.layers = [];
      this.surfaceCoefficients = [];
    }
  }

  /** Total thermal resistance including surfaces, m²·K/W. Spec: docs/specs/u-value.md */
  thermalResistance(): number {
    if (this.givenUFactor !== undefined) return 1 / this.givenUFactor;
    return this.layersResistance() + this.surfaceResistance();
  }

  /** Thermal transmittance, W/(m²·K). Spec: docs/specs/u-value.md */
  override uFactor(): number {
    return this.givenUFactor ?? 1 / this.thermalResistance();
  }

  private layersResistance(): number {
    return this.layers.reduce((sum, layer) => sum + layer.thermalResistance(), 0);
  }

  private surfaceResistance(): number {
    return this.surfaceCoefficients.reduce((sum, coefficient) => sum + 1 / coefficient, 0);
  }
}

function createLayers(input: LayeredConstructionInput["layers"]): readonly (Layer | AirLayer)[] {
  if (requireArray(input, "layers").length === 0) {
    throw new RangeError("layers must hold at least one layer");
  }
  return input.map((layer, i) => createLayer(requireObject(layer, `layers[${String(i)}]`)));
}

function createLayer(input: LayerInput | AirLayerInput): Layer | AirLayer {
  const { thickness, conductivity, resistance }: Partial<LayerInput & AirLayerInput> = input;
  if (resistance === undefined) return new Layer(input as LayerInput);
  if (thickness !== undefined || conductivity !== undefined) {
    throw new RangeError("resistance cannot be combined with thickness or conductivity");
  }
  return new AirLayer({ resistance });
}

function readSurfaceCoefficients(input: LayeredConstructionInput): readonly number[] {
  const internal = requirePositive(input.internalSurfaceCoefficient, "internalSurfaceCoefficient");
  if (input.externalSurfaceCoefficient === undefined) return [internal];
  return [
    internal,
    requirePositive(input.externalSurfaceCoefficient, "externalSurfaceCoefficient"),
  ];
}

function rejectLayeredInput(input: GivenConstructionInput): void {
  for (const name of [
    "layers",
    "internalSurfaceCoefficient",
    "externalSurfaceCoefficient",
  ] as const) {
    if (input[name] !== undefined) throw new RangeError(`uFactor cannot be combined with ${name}`);
  }
}
