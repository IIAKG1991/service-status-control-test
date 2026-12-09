# Service status control test — project log

Baseline: approved specification v2, 2026-12-09. Public repository verified empty before bootstrap. Architecture reviewed: same-origin static UI and Worker API, no database.

| Stage | Owner | Evidence / gate |
|---|---|---|
| v1 UTC status UI | Developer | Pending: managed worktree, TDD red/green, local-only diagnostic artifact and regression |
| v1 acceptance | QA / Main | Pending: isolated black-box artifact receipt, source review, head CI |
| v1 release | Main | Pending: merge tree, artifact digest, Workers Free preflight, deploy and live checks |
| v2 local/UTC toggle | Developer / QA / Main | Pending: new worktree from merged base, second draft PR, QA, CI, merge and same-Worker update |

Release evidence: head -> build -> external SHA-256 -> QA/CI -> merge tree -> deployment -> active Worker version and live behavior. Never publish intentionally defective builds. No extra paid infrastructure. SSH continuity unverified; delayed exec approval test deferred.
