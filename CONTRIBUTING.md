# Contributing

## Never commit standards content

EN, ISO and DSTU documents are copyrighted. This repository is public, and
deleting a file does not remove it from git history.

Do not commit, in any form (code, tests, comments, issues, commit messages):

- text of a standard, including translations and close paraphrases;
- tables or default values copied from a standard, whole or in large part;
- PDFs, scans, screenshots or worked examples taken from a standard.

Allowed: formulas in this project's own notation, explanations in your own
words, and a pointer such as "EN 12831-1:2017, clause 8".

`npm run check:public` enforces part of this. It also runs before each commit.
If the private norms repository is checked out next to this one (or
`HEATLOAD_NORMS_DIR` points at it), the check also looks for copied passages
and copied number sequences. It cannot catch everything, so review by eye too.

## Workflow

1. Pick an item from `docs/backlog.md`.
2. Write or update its spec in `docs/specs/`.
3. Write tests from the spec, then the code.
4. Run `npm run check`.
