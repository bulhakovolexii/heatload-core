---
name: write-spec
description: Draft a method spec in docs/specs from the private norms repository, in own words and own notation. Use before implementing any formula from the standard.
argument-hint: <spec name> <clause>
disable-model-invocation: true
---

Draft the spec: $ARGUMENTS

1. Check that the private norms repository is readable and holds the clause. If
   not, stop and say what is missing. Never reconstruct it from memory.
2. Read the clause and everything it refers to. List inputs, conditions, equations.
3. Fill in the template from `docs/specs/README.md`:
   - describe the method in your own words and use names suited to code;
   - cite clause and equation numbers;
   - name parameters without giving the standard's values;
   - invent an example with round numbers and work it through step by step.
4. Put anything ambiguous under "Open questions". Do not decide it silently.
5. Run `npm run check:public`.
6. Leave the status as `draft` and tell the maintainer what to compare with the
   standard before setting `verified`.
