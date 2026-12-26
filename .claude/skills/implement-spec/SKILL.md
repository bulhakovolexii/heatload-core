---
name: implement-spec
description: Implement a verified method spec from docs/specs as model classes, tests first.
argument-hint: <spec file>
disable-model-invocation: true
---

Implement: $ARGUMENTS

1. Read the spec. If its status is not `verified`, or it has open questions that
   affect the code, stop and say so.
2. Read `docs/architecture.md` and `src/model/Layer.ts`.
3. List the classes and methods to add. If the public API changes beyond the
   architecture document, ask first.
4. Write failing tests from the hand-worked example, then the code.
5. Run `npm run check`.
6. Ask the `method-reviewer` agent to compare spec and code. Fix what it finds.
7. Tick the item in `docs/backlog.md` and summarise any deviation from the spec.
