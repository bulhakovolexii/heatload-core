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
- [x] `Building` method and result breakdown by part
- [ ] `Room` method
- [x] Apartment: adjacent heated and unheated spaces

## Stage 3: verification and release

- [x] Cross-check against python-hvac (MIT, commit 9424756), 2026-12-27. It
      implements the standard method, so inputs were chosen where both methods
      must agree: no flat supplement on parts facing unheated spaces, equal air
      change, no ground contact. 203 invented buildings agree within the agreed
      0.1 W. This checks the arithmetic, not the choice of method. Ground contact
      is not covered
- Dropped 2026-12-27: private worked examples. The standard has none, and
  CEN/TR 12831-2 could not be found
- [x] API docs: `docs/api.md`
- [ ] Tag `v0.1.0` (GitHub only)
