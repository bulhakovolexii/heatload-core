---
paths:
  - "src/**/*.ts"
---

# Model code

- One class per file, default export, PascalCase file name. Re-export public
  classes from `src/index.ts`.
- Export an `XxxInput` interface next to each class, with units in its comments.
- The constructor takes one input object, validates it and builds children.
- Fields are `readonly`. Shared bases are `abstract` classes; mark overrides
  with `override`.
- Quantities are zero-argument methods named after the physical quantity. Prefer
  several small methods over one long formula, so each step can be tested.
- TSDoc on every public method: quantity, unit, and the spec it implements, e.g.
  `Spec: docs/specs/building-simplified.md`.
- Parents sum children through `heatTransferCoefficient()`. Do not branch on class.
- No display strings, rounding or kW in the model. `Layer.ts` is the style reference.
