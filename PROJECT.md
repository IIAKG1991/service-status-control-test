# Service status control test — project log

Baseline: approved specification v2, 2026-12-09. Public repository verified empty before bootstrap. Architecture reviewed: same-origin static UI and Worker API, no database.

| Stage | Owner | Evidence / gate |
|---|---|---|
| v1 UTC status UI | Developer | Pending: managed worktree, TDD red/green, local-only diagnostic artifact and regression |
| v1 acceptance | QA / Main | Pending: isolated black-box artifact receipt, source review, head CI |
| v1 release | Main | Pending: merge tree, artifact digest, Workers Free preflight, deploy and live checks |
| v2 local/UTC toggle | Developer / QA / Main | Pending: new worktree from merged base, second draft PR, QA, CI, merge and same-Worker update |

Release evidence: head -> build -> external SHA-256 -> QA/CI -> merge tree -> deployment -> active Worker version and live behavior. Never publish intentionally defective builds. No extra paid infrastructure. SSH continuity unverified; delayed exec approval test deferred.

v1 contract: GET /api/status, same-origin JSON object. Missing fields independently display «Нет данных»; ignore extras. Present name/errors strings must be nonblank (errors may also be null). Status enum ok/warning/error; time is a real UTC ISO calendar timestamp with Z. On load/refresh show progress; on transport, HTTP, JSON or validation failure hide all old fields, keep retry available. No client-generated timestamp.

TDD evidence (Docker Node 24): 5777dfd missing module; e32dadf behavioral RED 2/2 (404 vs 200; empty fields vs independent placeholders). c0112de GREEN 2/2. Local diagnostic tar contains only Node loopback adapter and Worker; derived from c0112de, not byte-identical. Digest sidecar is private to worktree. Source tests are author checks, not QA. Extracted tar smoke: page, parsed client JS and API 200. No QA receipt yet.
Release design: standard public Linux runner tests source, packages once, records tree and external SHA-256. QA and eventual single Worker uploader must consume the verified accepted package, uploading worker.mjs as an ES module unchanged (no bundling); never promote diagnostic tar. No CI or deployment triggered here.

BUG RECEIPT · VERIFIED (D1)
Problem    Valid errors:null displayed as missing.
Baseline   QA report and Chromium against extracted diagnostic package: actual «Нет данных», expected «Ошибок нет».
Root cause Diagnostic worker's explicit null branch was changed outside Git; missing-field branch was not involved.
Change     Package canonical worker.mjs instead of the diagnostic copy; fixed tar inputs and gzip/tar metadata.
Proof      Chromium at 320px: null/missing/nonempty text assertions passed in extracted final package. Source tests 2/2. Two packages byte-identical.
Gaps       None for developer reproduction; independent retest pending.
Source     mixed

BUG RECEIPT · PARTIAL (D2)
Problem    QA reported unmarked stale name and timestamp visible after refresh returned 503.
Baseline   Chromium diagnostic package: successful OldName at 10:00 UTC, manual 503, all four dd isVisible() false; retry showed NewName at 11:00 UTC.
Root cause Unproven. Old text remains in DOM; enclosing dl is hidden before fetch. DOM text alone cannot establish visibility.
Change     No speculative UI change. Added browser regression for 200/503/200, visible row count and recovered timestamp.
Proof      Final package Chromium: 200/503/200; after 503 zero visible rows; after retry four visible rows. Expected HTTP 503 console diagnostic.
Gaps       Need original QA browser/version, screenshot and computed style/rectangles after error notice on same digest.
Source     mixed

Final candidate SHA-256: 8e7ee52b3db0b4108e0188ccc0d03e3dc532bf50cdb2c229e3ddb7953d939550. CI: single read-only PR head job on standard public Linux; no push duplicate or matrix; remote performance unmeasured. Use same scripts/package.sh and scripts/release.sh for v1/v2. Operator only: verify independent QA digest, CI artifact and merged tree, Free account and exact approved account/Worker, existing bindings/routes and absence of conflicting configuration. Stop on mismatch. In authorized clean operator environment with existing CLI, set CONFIRM_RELEASE to name:digest then bash scripts/release.sh ARCHIVE DIGEST NAME. No automatic release on merge. Verify active version and live page/API after authorized deployment. Release CLI integration not executed.
