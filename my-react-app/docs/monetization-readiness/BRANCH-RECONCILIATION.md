# Branch reconciliation (2026-12-25)

| Ref | Commit before |
|---|---|
| `main` | `98f30fc` |
| `bulbuli-3-foundation` | `0c6335f` |
| merge base | `293b0f3` |

`main` was 45 commits ahead of the base and preview 3 commits ahead. (A shallow clone reports
different counts; unshallow before comparing.)

- Preview-only work kept: the Git & GitHub course expansion, practice simulator, missions and
  learning dashboard (`e2c97c7`, `e971c16`, `0c6335f`).
- Method: a `--no-ff` merge of preview into a work branch that started at `main`. No history was
  rewritten and `main` was not touched.
- Conflicts: two files, both documentation or QA inventory. `CODING-COURSES.md` keeps both sides'
  text. `docs/qa/dist-baseline.txt` keeps one `preload-helper` entry.
- Auto-merged code (`quiz/engine.js`, `quiz/index.html`, `courses.test.js`) was checked: tests
  (959 pass, 1 existing TODO), lint, build, and a Chromium smoke test at 1280px and 360px of the
  main routes, all six courses and all five Git practice modes (no page errors, no horizontal overflow).
  Supabase was blocked during the smoke test, so signed-in flows were not exercised.
