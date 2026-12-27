# U-value from layers

- Status: verified
- Source: DSTU 9191:2022 (without amendment 1), clause 5.1, eq. (2); annexes A, Б, В
- Checked by / date: Oleksii Bulhakov, 2026-12-27

## Scope and limits

Gives the `uFactor` of an opaque part made of flat layers, each uniform across
the whole area. EN 12831-1 takes a finished U-value, so this step follows the
national standard.

Not covered:

- windows and glazed doors, whose U-value is always given;
- layers with something else running through them, such as timber frames or
  joists. Adding up layers would understate the loss there, so the caller
  passes a finished U-value;
- thermal bridges, which are handled by the supplement in
  [building-simplified.md](building-simplified.md).

## Inputs

"Allowed range" is this project's runtime check, not a requirement of the standard.

### Opaque part: either layers or a finished U-value, never both

| Name in code                 | Meaning                                                | Unit     | Allowed range |
| ---------------------------- | ------------------------------------------------------ | -------- | ------------- |
| `layers`                     | Solid and air layers, from inside to outside           | -        | at least one  |
| `internalSurfaceCoefficient` | Heat transfer coefficient of the indoor surface        | W/(m²·K) | > 0           |
| `externalSurfaceCoefficient` | Same for the other surface; omitted for ground contact | W/(m²·K) | > 0           |
| `uFactor`                    | Finished U-value, instead of the three rows above      | W/(m²·K) | > 0           |

### Layer

| Name in code   | Kind      | Meaning                                    | Unit    | Allowed range |
| -------------- | --------- | ------------------------------------------ | ------- | ------------- |
| `thickness`    | solid     | Thickness                                  | m       | > 0           |
| `conductivity` | solid     | Design conductivity, not the dry-state one | W/(m·K) | > 0           |
| `resistance`   | air layer | Resistance of a closed air layer, given    | m²·K/W  | > 0           |

The caller picks the surface coefficients (annex Б), the conductivity for the
operating conditions (annex A) and the air layer resistance (annex В).

## Equations

`d` thickness, `k` conductivity, `hi` and `he` indoor and outdoor surface
coefficients, `i` runs over the layers.

| Step | Quantity          | Equation                     | Unit     | Source             |
| ---- | ----------------- | ---------------------------- | -------- | ------------------ |
| 1    | Resistance, solid | `R_i = d_i / k_i`            | m²·K/W   | part of eq. (2)    |
| 2    | Resistance, air   | `R_i` as given               | m²·K/W   | note to eq. (2)    |
| 3    | Total resistance  | `R = 1/hi + sum(R_i) + 1/he` | m²·K/W   | eq. (2)            |
| 4    | U-value           | `U = 1 / R`                  | W/(m²·K) | clause 5.6, note 5 |

The order of layers does not change the result.

## Hand-worked example

All inputs are invented and are not recommendations.

`hi = 5`, `he = 10`; layer 1: 0.12 m at 0.6 W/(m·K); layer 2: 0.1 m at 0.05.

1. `R_1` = 0.12 / 0.6 = 0.2; `R_2` = 0.1 / 0.05 = 2 m²·K/W
2. `R` = 0.2 + 0.2 + 2 + 0.1 = 2.5 m²·K/W
3. `U` = 1 / 2.5 = **0.4 W/(m²·K)**

Variant: an air layer of 0.625 m²·K/W is added. `R` = 3.125, `U` = **0.32**.

## Project decisions

Agreed by the maintainer on 2026-12-27.

- **Floor on the ground.** Annex Б has no outer coefficient for a surface that
  touches the ground, and clause 5.3 sends such parts to another standard. For
  them `externalSurfaceCoefficient` is omitted and `1/he` drops out of step 3.
  This slightly overstates the loss and is a project extension.
- **Air layers.** A separate `AirLayer` class takes `resistance`. It answers
  `thermalResistance()` like `Layer`, so the part sums both alike.
- **Ventilated cavity.** The standard does not say whether layers outside the
  cavity count. The caller lists only the layers up to it.

## Open questions

None.
