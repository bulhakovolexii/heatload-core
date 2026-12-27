# API

Everything is exported from `heatload-core`. For a complete example, see the
[README](../README.md); for the method, [building-simplified.md](specs/building-simplified.md).

## Rules for all classes

- A constructor takes one plain object, so input can be stored as JSON.
- Units are SI: m, m², m³, W, W/(m²·K), °C. Temperature differences are in K.
- Areas use external dimensions, volumes internal ones.
- Quantities are methods without arguments. Results are not rounded.
- Invalid input throws a `RangeError` that names the field. Numbers given as text
  and `null` are invalid. A field set to `undefined` counts as omitted.
- Most misspelled or unknown fields are ignored without an error. TypeScript
  catches them in object literals, but not in parsed JSON.
- Instances do not change. For a variant, create a new one.

## `Building`

The design heat load of a building, or of an apartment taken as a small building.

| Input                     | Unit     | Meaning                                                            |
| ------------------------- | -------- | ------------------------------------------------------------------ |
| `internalTemperature`     | °C       | One design temperature for the building, above the external one    |
| `externalTemperature`     | °C       | Reference outdoor design temperature                               |
| `volume`                  | m³       | Indoor air volume, > 0                                             |
| `airChangeRate`           | h⁻¹      | Air changes per hour, > 0                                          |
| `thermalBridgeSupplement` | W/(m²·K) | Added to the U-value of every part without its own supplement, ≥ 0 |
| `walls`                   |          | List of `Wall` inputs                                              |
| `floors`                  |          | List of `Floor` inputs                                             |
| `ceilings`                |          | List of `Ceiling` inputs                                           |
| `windows`                 |          | List of `Window` inputs outside any wall, such as roof windows     |

The four lists are optional, but together they must hold at least one part.
Exclude roof windows from the area of the ceiling.

| Method                      | Unit | Result                                                                                |
| --------------------------- | ---- | ------------------------------------------------------------------------------------- |
| `designHeatLoad()`          | W    | Transmission and ventilation loss together                                            |
| `transmissionHeatLoss()`    | W    | Loss through the envelope                                                             |
| `ventilationHeatLoss()`     | W    | Loss with the exchanged air                                                           |
| `heatLossBreakdown()`       | W    | `walls`, `windows`, `doors`, `floors`, `ceilings`, `ventilation`; adds up to the load |
| `heatTransferCoefficient()` | W/K  | Sum over the envelope                                                                 |
| `temperatureDifference()`   | K    | Indoor minus outdoor temperature                                                      |

`Building.airHeatCapacity` is the heat capacity of air per unit volume, Wh/(m³·K).
The parts are available as `walls`, `floors`, `ceilings` and `windows`.

## Envelope parts

`Wall`, `Floor`, `Ceiling`, `Window` and `Door`. `Building` creates them from its
input; they can also be created directly.

| Input                     | Unit     | Meaning                                                         |
| ------------------------- | -------- | --------------------------------------------------------------- |
| `area`                    | m²       | Net area, > 0. A wall takes `grossArea` instead                 |
| `temperatureFactor`       |          | Share of the temperature difference that acts on it, 0 to 1     |
| `thermalBridgeSupplement` | W/(m²·K) | ≥ 0. Use 0 only if the U-value already includes thermal bridges |

Two values can be omitted:

- `thermalBridgeSupplement` inside a `Building`, which fills in its own;
- `temperatureFactor` of a window or door inside a wall, which takes the wall's.

| Method                      | Unit     | Result                                                           |
| --------------------------- | -------- | ---------------------------------------------------------------- |
| `area()`                    | m²       | Net area                                                         |
| `uFactor()`                 | W/(m²·K) | U-value without the supplement                                   |
| `temperatureFactor()`       |          | As given or inherited                                            |
| `thermalBridgeSupplement()` | W/(m²·K) | As given or filled in                                            |
| `heatTransferCoefficient()` | W/K      | Area × (U-value + supplement) × factor; a wall adds its openings |

### Windows and doors

`Window` and `Door` also need `uFactor`, a finished U-value.

### Walls, floors and ceilings

They take either a finished `uFactor` or the layers, never both:

| Input                        | Unit     | Meaning                                                  |
| ---------------------------- | -------- | -------------------------------------------------------- |
| `layers`                     |          | List of layers from inside to outside, at least one      |
| `internalSurfaceCoefficient` | W/(m²·K) | Heat transfer coefficient of the indoor surface, > 0     |
| `externalSurfaceCoefficient` | W/(m²·K) | Same for the other surface. Omit only for ground contact |

A layer is one of:

- solid: `{ thickness, conductivity }`, in m and W/(m·K);
- closed air layer: `{ resistance }`, in m²·K/W.

Pass a finished `uFactor` for constructions with timber or other parts running
through the layers. For a ventilated cavity, list only the layers up to it. See
[u-value.md](specs/u-value.md).

`thermalResistance()` gives the total resistance in m²·K/W, and `layers` holds the
created `Layer` and `AirLayer` objects.

### Walls only

| Input       | Meaning                                                             |
| ----------- | ------------------------------------------------------------------- |
| `grossArea` | Area in m², including windows and doors. Must be larger than theirs |
| `windows`   | Optional list of windows                                            |
| `doors`     | Optional list of doors                                              |

`opaqueHeatTransferCoefficient()` is the coefficient without windows and doors, in
W/K. The openings are available as `windows` and `doors`.

## Layers

`Layer` and `AirLayer` can be used on their own. Both answer
`thermalResistance()` in m²·K/W.

```js
import { Layer } from "heatload-core";

new Layer({ thickness: 0.12, conductivity: 0.6 }).thermalResistance(); // 0.2
```

## Base classes and types

`EnvelopePart` and `OpaquePart` are abstract and useful for type checks. Every
class exports its input type, such as `BuildingInput` or `WallInput`.
`HeatLossBreakdown` describes the result of `heatLossBreakdown()`.
