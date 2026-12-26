# heatload-core

Public, MIT-licensed TypeScript package (ESM): an OOP model of the simplified room and
building design heat load methods of EN 12831-1:2017. No UI, no reference data.
The calculator UI, WordPress integration and reference data live in private repos.

## Commands

- `npm run check`: lint, type check, tests, build and public-content check. Run before finishing.
- `npm test -- test/model/Layer.test.ts`: one test file.
- `npm run format`: fix formatting.

## Hard rules

1. **This repo is public.** Never write text, tables, default values or worked
   examples from a standard into any file, comment, test or commit message. Use
   own-notation formulas and clause references only. See `CONTRIBUTING.md`.
2. **Never invent the method.** Every formula and coefficient needs a spec in
   `docs/specs/` with status `verified`. If a spec is missing, still a draft, or
   unclear, stop and ask. Do not fill gaps from memory or from another standard.
3. **No embedded normative values in `src/`.** Values arrive through constructors.
   Only physical and unit constants may be `static` fields.
4. **No runtime dependencies**, and no Node or DOM APIs in `src/`.

## TypeScript

- `strict` is on. No `any`, no non-null `!`, no `@ts-ignore`.
- Relative imports use the `.js` extension, as NodeNext requires, even though the
  source file is `.ts`.
- Input types do not replace runtime checks: input often comes from forms or JSON.
- The package is installed from GitHub, not npm. `private: true` stays.

## Private norms repository

If available, it is at `../heatload-norms`. Read it to check a formula.
Never edit it from here and never copy from it into this repo.

## Where things are

- `src/model/`: domain classes, one per file. `src/index.ts`: public exports.
- `docs/architecture.md`: class design. Read before adding or changing a class.
- `docs/specs/`: method specs. `docs/backlog.md`: ordered work items.

## Working style

- One backlog item per branch. Tests first, from the spec's hand-worked example.
- Ask before changing the public API, adding a dev dependency or widening scope.
- Never bypass git hooks. Pushing and tagging are done by the maintainer.
