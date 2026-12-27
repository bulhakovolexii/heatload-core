# Parameters of the simplified methods

- Status: verified
- Source: EN 12831-1:2017, tables 10 and 12, clauses 7.3 and 8.3
- Checked by / date: Oleksii Bulhakov, 2026-12-27

## Scope and limits

Names, units and meaning of what the building method (clause 8) and the room
method (clause 7) take. There are no values here: they come from the caller.
How the building method uses its inputs is in
[building-simplified.md](building-simplified.md). The room method has no spec
yet, so its rows only reserve names and are not enough to implement it.

## Inputs

### Heated space

| Name in code              | Meaning                                                      | Unit     | Building | Room     | Where the standard points for a value |
| ------------------------- | ------------------------------------------------------------ | -------- | -------- | -------- | ------------------------------------- |
| `internalTemperature`     | Design indoor temperature                                    | °C       | yes      | yes      | A.4.2, B.4.2                          |
| `externalTemperature`     | Reference outdoor design temperature                         | °C       | yes      | yes      | A.4.1, national data only             |
| `volume`                  | Air volume by internal dimensions                            | m³       | yes      | yes      | measured                              |
| `airChangeRate`           | Air changes per hour; the two methods have separate defaults | h⁻¹      | yes      | yes      | A.3.4, B.3.4                          |
| `thermalBridgeSupplement` | Flat addition to the U-value of every part                   | W/(m²·K) | yes      | yes      | A.3.2, B.3.2 or A.2.1, B.2.1          |
| `heatingUpPower`          | Extra power to warm up after a setback                       | W        | no       | optional | 6.3.4                                 |

### Envelope part

| Name in code              | Meaning                                                      | Unit     | Building | Room     | Where the standard points for a value |
| ------------------------- | ------------------------------------------------------------ | -------- | -------- | -------- | ------------------------------------- |
| `area`                    | Net area by external dimensions                              | m²       | yes      | yes      | measured                              |
| `uFactor`                 | Thermal transmittance                                        | W/(m²·K) | yes      | yes      | A.4.3, B.4.3                          |
| `temperatureFactor`       | Share of the indoor-outdoor difference that acts on the part | -        | yes      | yes      | A.3.3, B.3.3 or A.2.4, B.2.4          |
| `thermalBridgeSupplement` | Replaces the value of the heated space for this part         | W/(m²·K) | optional | optional | as above                              |

## Left to the caller

These affect the inputs but are not inputs of the model:

- **Area conversion.** The ratio between external and internal areas (eq. (52),
  A.3.1, B.3.1) is applied before `area` is passed in, or is not needed when
  external dimensions are known from a plan.
- **What lies behind a part.** Outdoor air, an unheated space, the ground or a
  heated space next door is expressed only through `temperatureFactor`.
- **Which defaults apply.** National data come before the standard's own
  informative defaults (A.1).

## Equations

None. Eq. (52) is the caller's.

## Hand-worked example

Not applicable: this file defines no calculation.

## Project decisions

Agreed by the maintainer on 2026-12-27.

- **Ground and adjacent spaces.** They enter only through `temperatureFactor`.
  The model has no "adjacent to" code of its own.
- **Ground contact.** The caller uses the tabulated factor of the simplified
  methods. The detailed calculation of the standard method (6.3.2.4, annex E) is
  not used. The table can overstate the loss of an uninsulated floor, which is
  acceptable when choosing a boiler.
- **U-value from layers.** The simplified methods take a finished U-value. How
  to get one from layers belongs in a separate spec, `u-value.md`.

## Open questions

None.
