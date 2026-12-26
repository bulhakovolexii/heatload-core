---
paths:
  - "test/**/*.ts"
---

# Tests

- Mirror `src/`: `src/model/Wall.ts` is tested in `test/model/Wall.test.ts`.
- Take expected values from the spec's hand-worked example. Never paste the
  code's own output as the expected value.
- Use invented round inputs. Never use inputs or results from a standard.
- For each method, cover the example, each branch, the limits of validity and one
  property, e.g. more insulation never raises the heat load.
- Import from `src/index.ts` when the class is public.
