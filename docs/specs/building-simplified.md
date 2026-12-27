# Simplified building method

- Status: verified
- Source: EN 12831-1:2017, clause 8 (limits: clause 5)
- Checked by / date: Oleksii Bulhakov, 2026-12-27

## Scope and limits

Gives one steady-state design heat load for a whole building, for example to
choose a replacement boiler. The result says nothing about single rooms.

The method fits only when all of these hold (clause 5, table 4, row 3):

- the building is residential or used in a similar way;
- it already exists, so the method is not for designing new buildings;
- it is ventilated naturally.

It must not replace the standard method when both the heat source and the
emitters are being substantially renewed (clause 5, table 4, footnote).

The model cannot check these limits from its inputs. They belong in the doc
comment of `Building`, and the consumer has to tell the user about them.

Not included: reheating after a setback (8.3.1 leaves it out), hot water, and
mechanical ventilation.

## Inputs

"Allowed range" is this project's runtime check, not a requirement of the standard.

### Building

| Name in code              | Meaning                                                           | Unit     | Allowed range                  |
| ------------------------- | ----------------------------------------------------------------- | -------- | ------------------------------ |
| `internalTemperature`     | One design indoor temperature for the building                    | °C       | finite, above the external one |
| `externalTemperature`     | Reference outdoor design temperature, no time-constant correction | °C       | finite                         |
| `volume`                  | Indoor air volume                                                 | m³       | > 0                            |
| `airChangeRate`           | Air changes per hour for the building                             | h⁻¹      | > 0                            |
| `thermalBridgeSupplement` | Flat addition to every U-value for thermal bridges                | W/(m²·K) | ≥ 0                            |

### Each envelope part

| Name in code              | Meaning                                                                                        | Unit     | Allowed range |
| ------------------------- | ---------------------------------------------------------------------------------------------- | -------- | ------------- |
| `area`                    | Area by external dimensions, net of openings listed as parts themselves                        | m²       | > 0           |
| `uFactor`                 | Thermal transmittance, given or found from layers                                              | W/(m²·K) | > 0           |
| `temperatureFactor`       | Share of the indoor-outdoor difference that acts on the part                                   | -        | 0 to 1        |
| `thermalBridgeSupplement` | Optional. Replaces the building value for this part; 0 if the U-value already includes bridges | W/(m²·K) | ≥ 0           |

Only parts on the boundary of the heated volume count: those facing outdoor air,
an unheated space or the ground (8.3.2). Partitions inside it are left out.

Values for all of these come from the caller. This spec gives none.

### Constant

Heat capacity of air per unit volume: 0.34 Wh/(m³·K), fixed by clause 8.3.3. A
`static` physical constant of `Building`, not an input.

## Equations

Symbols: `A` area, `U` U-value, `dU` thermal bridge supplement, `f` temperature
factor, `V` volume, `n` air change rate, `c` the air constant above,
`Ti` and `Te` indoor and outdoor temperature. `p` runs over the envelope parts.

| Step | Quantity                        | Equation                         | Unit | Source           |
| ---- | ------------------------------- | -------------------------------- | ---- | ---------------- |
| 1    | Heat transfer coefficient, part | `H_p = A_p · (U_p + dU_p) · f_p` | W/K  | part of eq. (55) |
| 2    | Transmission loss               | `Q_T = sum(H_p) · (Ti − Te)`     | W    | eq. (55)         |
| 3    | Ventilation loss                | `Q_V = V · n · c · (Ti − Te)`    | W    | eq. (56)         |
| 4    | Design heat load                | `Q = Q_T + Q_V`                  | W    | eq. (54)         |

`dU_p` is the part's own supplement if given, otherwise the building's.

In the classes, step 1 is `heatTransferCoefficient()` of a part and steps
2 to 4 are `transmissionHeatLoss()`, `ventilationHeatLoss()` and
`designHeatLoad()` of `Building`.

A wall takes `grossArea`, which includes its windows and doors, and subtracts
their areas to get its own `area`. Its `heatTransferCoefficient()` adds the
openings back, each with its own U-value.

`heatLossBreakdown()` gives `H_p · (Ti − Te)` summed by kind of part, with
openings apart from walls, and the ventilation loss. The entries add up to `Q`.

## Hand-worked example

All inputs are invented and are not recommendations.

`Ti = 20`, `Te = −10`, so the difference is 30 K. `V = 250`, `n = 0.4`,
`c = 0.34`, `dU = 0.2`. The walls measure 120 m² including 20 m² of windows.

| Part    | A              | U + dU          | f   | H, W/K |
| ------- | -------------- | --------------- | --- | ------ |
| Walls   | 120 − 20 = 100 | 0.8 + 0.2 = 1.0 | 1   | 100    |
| Windows | 20             | 1.8 + 0.2 = 2.0 | 1   | 40     |
| Ceiling | 50             | 0.3 + 0.2 = 0.5 | 0.8 | 20     |
| Floor   | 50             | 0.6 + 0.2 = 0.8 | 0.4 | 16     |

1. Sum of `H` = 100 + 40 + 20 + 16 = 176 W/K
2. `Q_T` = 176 · 30 = 5280 W
3. `Q_V` = 250 · 0.4 · 0.34 · 30 = 1020 W
4. `Q` = 5280 + 1020 = **6300 W**

Variant: the floor has its own supplement of 0. Its `H` becomes
50 · 0.6 · 0.4 = 12 W/K, the sum 172 W/K, `Q_T` 5160 W and `Q` **6180 W**.

### Apartment

Same temperatures and `dU`; `V = 150`, `n = 0.4`. One outside wall of 30 m²
with a 5 m² window, a wall of 12 m² to an unheated stairwell with a 2 m² door, a
floor over an unheated basement and a heated apartment above.

| Part           | A           | U + dU          | f   | H, W/K |
| -------------- | ----------- | --------------- | --- | ------ |
| Outside wall   | 30 − 5 = 25 | 0.8 + 0.2 = 1.0 | 1   | 25     |
| Window         | 5           | 1.8 + 0.2 = 2.0 | 1   | 10     |
| Stairwell wall | 12 − 2 = 10 | 1.8 + 0.2 = 2.0 | 0.5 | 10     |
| Entrance door  | 2           | 1.8 + 0.2 = 2.0 | 0.5 | 2      |
| Floor          | 50          | 0.8 + 0.2 = 1.0 | 0.4 | 20     |
| Ceiling        | 50          | 1.8 + 0.2 = 2.0 | 0   | 0      |

1. Sum of `H` = 67 W/K, `Q_T` = 67 · 30 = 2010 W
2. `Q_V` = 150 · 0.4 · 0.34 · 30 = 612 W
3. `Q` = 2010 + 612 = **2622 W**

Variant: the apartment above is taken as unheated, `f = 0.5`. The ceiling gives
50 W/K, the sum is 117 W/K, `Q_T` 3510 W and `Q` **4122 W**.

## Project decisions

Agreed by the maintainer on 2026-12-27.

- **Limits.** The restrictions in clause 5, table 4 are worded for rooms but the
  cell spans both simplified methods, so they apply here too.
- **Thermal bridges.** Only the flat supplement is supported in v0.1.0, because
  eq. (55) has no term for bridges calculated separately. A supplement of 0 is
  valid only when the U-value already contains their effect.
- **Temperature factor.** `Building` takes a finished factor. If the temperature
  of the adjacent space is known, the caller may calculate the factor with
  eq. (10) of the standard method (6.3.2.5). That is a project extension.
- **Apartments.** An apartment may be calculated as a small building: one indoor
  temperature, one air change rate, and only the parts on its boundary. This is
  a project extension, and the consumer must tell the user so.
- **Dimensions.** `area` uses external dimensions and `volume` internal ones.
  Clause 8 does not say which to use for areas; this follows clause 7.3.2. The
  caller derives both from its plan. The model cannot detect a mix-up, so the
  doc comments must state it.
- **Windows and doors.** They take an omitted `temperatureFactor` from their
  wall, because the same space lies behind both. They take an omitted
  `thermalBridgeSupplement` from the building, not from the wall: eq. (55) adds
  it to every part, and a wall may have a value of its own.
- **Windows outside a wall**, such as roof windows, are passed to the building
  directly. The caller excludes their area from the ceiling.
- **Empty envelope.** A building needs at least one envelope part.

## Open questions

None.
