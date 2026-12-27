# Backlog

Work from top to bottom. An item is done when `npm run check` passes and its spec
is linked from the doc comment of the code.

## Stage 0: foundation

- [x] Tooling, public-content check, `Layer` as the style reference
- [x] `EnvelopePart`, `OpaquePart`, `Window`, `Door`, `Wall` with net area
      (geometry and U-value only, no normative factors)

## Stage 1: specs (needs the purchased standard)

- [x] `building-simplified.md` from clause 8: inputs, equations, validity limits
- [ ] `room-simplified.md` from clause 7: same
- [x] `parameters.md`: name, unit and meaning of each parameter the two methods
      take, **without values**
- [x] `u-value.md`: U-value of an opaque part from its layers (DSTU 9191:2022,
      clause 5.1). Needed before `OpaquePart`
- [x] Decide how ground contact and adjacent spaces enter the simplified methods

## Stage 2: methods

- [x] `Floor`, `Ceiling` and the temperature factor
- [ ] `Building` method and result breakdown by part
- [ ] `Room` method
- [ ] Apartment: adjacent heated and unheated spaces

## Stage 3: verification and release

- [ ] Cross-check against an independent implementation (python-hvac, MIT). It
      implements the standard method, so agree on an expected difference first
- [ ] Run private worked examples from the norms repository, outside this repo
- [ ] API docs, tag `v0.1.0` (GitHub only)
