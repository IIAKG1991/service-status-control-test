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

Release workflow (supersedes local CLI instructions above). Both versions use the same manual Release accepted Worker workflow and fixed target service-status-control-test. No push/merge-triggered deployment. PR #1 previous published head 3b928897c26ac2658ed6d466b7ba8c5b78742276: check succeeded, run 48296470784. Initial independent QA reported D1 and D2; developer retest and evidence boundaries are recorded above. Independent final QA receipt is not inferred from developer tests. Workflow-only revision leaves worker.mjs, local.mjs and scripts/package.sh byte-for-byte unchanged: prior behavioral evidence applies to identical package bytes, not to the new Git revision or release code. Require successful new head CI and independent accepted digest before release.

Operator preflight (read-only; stop on unavailable evidence):
1. Confirm public repo, standard hosted Linux, existing production environment restricted to main with authorized review and independent acceptance of PR/head/tree/run/digest. Do not initialize missing protection or credentials as part of a run.
2. In Cloudflare dashboard verify Account ID against the intended account, Workers Free (no paid subscription), current requests/CPU/script size and available quota against current Free limits; confirm approved workers.dev subdomain and routing without a paid dependency. Verify scoped Worker Scripts token for this account, without logging its value. Do not use global keys.
3. Inspect Workers & Pages and read script settings/deployments for the exact name. First release: genuinely absent; not a permission or transient error. Update: same previously released Worker, single 100% active version ID from prior receipt, no unexpected bindings, routes or configuration. Deny split traffic. Ensure exclusive writer for whole read/write window (including dashboard and other automations); a GitHub concurrency group alone does not provide a Cloudflare lock. If exclusivity cannot be established, **do not approve**.
4. Only after these checks arrange production environment attestation WORKER_RELEASE_PREFLIGHT = ACCOUNT_ID:service-status-control-test:PREVIOUS:DIGEST (PREVIOUS = absent or exact UUID), with account variable CLOUDFLARE_ACCOUNT_ID and secret CLOUDFLARE_API_TOKEN already available. No secrets in inputs. Dispatch only on current main tip equal to PR merge SHA. Workflow requires head and merge tree equality, exact successful PR CI from this repository and accepted package SHA. Uses the extracted module bytes, not a rebuild. No automatic retry of writes.
5. Check receipt: match new active 100% version UUID and its workers/message annotation to accepted digest. Verify from a separate client on the approved HTTPS origin: page, /app.js and /api/status (HTTP 200, correct MIME and fields), UTC display and refresh; record timestamp, active version and digest. A working URL alone is not build identity. If verification fails or write response is uncertain, inspect active deployment and version before any retry; do not claim success or overwrite an unexpected version. Do not silently create routes or enable billing.

Local workflow validation: offline YAML parse/structure, shell syntax and guard tests. CF integration, production environment controls, quotas and live verification not exercised; no deployment. New release path serialized with no extra PR job or duplicate push runner.

## v2 — UTC / местное время
v1: QA и CI 48298428282 для head d8273171c3a8577ad739f4bbae359b97709b265d; merge 5fe9392ed15b8ef3bd37690fb72a018aa100be7e, tree 0d9c1335ca4a3a3c316d857245dced6e0e1c6846. Выпуск ожидается.
v2: по умолчанию UTC. Местное время использует зону браузера и тот же момент из API; переключение не обновляет данные. Отсутствующее время — «Нет данных» в обоих режимах. Механизм выпуска прежний.
