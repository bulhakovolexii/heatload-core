# Architecture

The model follows the style of `src/model` in
[bilux-calc](https://github.com/bulhakovolexii/bilux-calc): one class per
physical thing, created from a plain input object, with each quantity in the
method exposed as a small, named method.

## Kept from bilux-calc

- **Composition mirrors the building.** `Building` creates its envelope parts,
  a wall creates its windows and doors, an opaque part creates its layers.
- **Plain object in.** `new Building(inputData)` accepts serialisable JSON.
- **Quantities are methods, not stored fields**: `area()`, `uFactor()`,
  `thermalResistance()`, `heatTransferCoefficient()`.
- **Uniform interface.** Every envelope part answers `heatTransferCoefficient()`
  in W/K, so a parent sums its children without knowing their type.

## Changed on purpose

| bilux-calc                                        | Here                                           | Why                                           |
| ------------------------------------------------- | ---------------------------------------------- | --------------------------------------------- |
| Classes import `reference-data/*`                 | Callers pass numbers in                        | Data is private and differs per country       |
| JavaScript                                        | TypeScript, `strict`                           | Units and shapes of input are part of the API |
| Behaviour depends on Ukrainian UI labels          | English codes, or a numeric factor             | UI text can change without breaking results   |
| `parseFloat` in constructors; thickness in mm     | Numbers in SI units only; invalid input throws | Parsing belongs to the form                   |
| `find()` on missing data fails with a `TypeError` | Validation with a clear message                | Errors reach the UI in a usable form          |
| `uFactor`, `area` repeated in each class          | Shared base class for envelope parts           | One place to fix                              |
| Monthly energy use                                | Peak load only                                 | Different method and scope                    |

## Planned classes

Names and relations are the design. Which inputs each class needs is decided by
the verified specs, not by this file.

```
EnvelopePart (abstract)   area(), uFactor(), temperatureFactor(), heatTransferCoefficient()
├── OpaquePart            has Layer[] and AirLayer[], or a given U-value
│   ├── Wall              has Window[] and Door[]; area() is net of openings,
│   │                     heatTransferCoefficient() includes them
│   ├── Floor
│   └── Ceiling
├── Window
└── Door

HeatedSpace (abstract)    transmissionHeatLoss(), ventilationHeatLoss(), designHeatLoad()
├── Room                  simplified room method
└── Building              simplified building method
```

`HeatedSpace` will be extracted when `Room` is added; until then `Building` stands
alone.

`Room` and `Building` are two methods from two clauses. A building result is not
assumed to equal the sum of its rooms.

## Conventions

- Units: m, m², m³, W, W/(m²·K), W/K, °C, h⁻¹. State the unit in the doc comment. Convert
  to kW only in the consumer.
- Each class exports its input type, e.g. `Layer` and `LayerInput`.
- An instance does not change after construction. For a variant, create a new one.
- Results are not rounded.
- Choosing a boiler model is out of scope; it belongs to the private project.
