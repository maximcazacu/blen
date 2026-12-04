
# blen. Autonomous Growth Engine

The pilot combines a deterministic Node 24 runner, isolated client profiles, a private SQLite history, a draft campaign pipeline and eleven repository-scoped Codex skills. Read [initial assessment](knowledge/WEBSITE_ARCHITECTURE.md), [approval policy](knowledge/APPROVAL_POLICY.md) and [pilot roadmap](knowledge/GROWTH_ROADMAP.md).

## Run locally

```powershell
npm.cmd ci
$env:PLAYWRIGHT_CHANNEL = 'msedge'
npm.cmd run growth:validate
npm.cmd run growth:test
npm.cmd run growth:audit -- --screenshots
```

Edge is the existing Windows browser. For bundled Chromium, unset `PLAYWRIGHT_CHANNEL` and install with `npx playwright install chromium`. The process needs outbound HTTPS for the public website and permission to launch Chromium. The public audit checks only GET/HEAD and blocks third-party traffic and API requests. Contact form submission belongs to isolated test fixtures.

Use `--http-only` for HTTP checks without a browser. This mode has separate history and cannot be treated as a full run. Use `--state` with an isolated path for same-day rechecks. Keep `.growth-state/` private. Local day keys use the client's IANA timezone. SQLite serializes claims across days and deduplicates successful daily runs. Failed attempts can be retried, including after an interrupted lease expires. Run logs are JSON summaries, intermediate stages keep independent outcomes, and the original evidence remains in history.
`.growth-state/<client>/full/` contains the SQLite history, JSON observations, deduplicated bug register, scored backlog, optional screenshots and Markdown reports. Run on Monday for the previous seven days and the first of each month for the prior calendar month. Missing scheduled days must count when assessing the pilot's execution rate.

## Daily operations

The Codex automation is the recurring operator. It runs the CLI in this checkout, reads the evidence, checks relevant public sources and authorized integrations, and uses the skills to route verified signals or prepare reviewable work. GitHub Actions validates a PR and has no daily trigger or deployment job. The existing Cloudflare production workflow is separate. A local host must be available and able to execute the audit. Review the first triggered run before counting the schedule as proven.

The review workflow also builds the Cloudflare Pages package in dry-run mode and runs a loopback browser smoke test. To repeat it locally, run `npm run build:pages` followed by `npm run test:pages` with the installed Playwright browser. The test verifies the preview noindex header, posts a fictional inquiry to the packaged Worker, and checks that the browser's receipt matches one row in an ephemeral D1 database.

Read [the integration inventory](knowledge/INTEGRATIONS.md) before ingesting data. The committed profile represents verified connection status as of the baseline. Verify connectors independently before changing status. Store all private inputs and analytics snapshots outside Git. Submit a private aggregate evidence record with:

```powershell
node growth-engine/scripts/ingest-signal.mjs --client blen --file C:/path/to/private-signal.json
```

The schema in `orchestration/model.mjs` defines the record. Use a valid campaign ID, stable signal ID, date, source, evidence reference, confidence, signal kind and short aggregate observation. Verified signals produce one routed task. A tentative observation stays in history. Engineers and editors work in a development branch or private drafts, subject to the approval policy.

The [editorial calendar](content/CALENDAR.md), [campaign records](campaigns/index.json) and `npm run growth:validate -- --links` provide pilot content and UTM attribution setup. The content records reference local private drafts in `.growth-state/blen/editorial`. Create cross-channel versions only when a distinct audience and format justify them.

Run `npm run growth:campaign-preflight` before reviewing a campaign. It checks the blen. social destination URLs and one 390 px landing-to-contact journey per campaign, then writes a private preflight report. It checks canonical URLs, horizontal overflow, the primary CTA and form visibility. Measurement and submission are separate capabilities.

## Reuse for another client

Copy and rename `config/client-template.json` so its filename matches its client ID. Supply a verified origin, timezone, route inventory and read-only integration status. Route inventory, copy, private storage and approvals are per client. The pilot ships blen.-specific campaigns and a backlog. A second client needs its own campaign and task records before using signal ingestion. The multi-client audit has isolated files and SQLite data by profile. It does not provide SaaS tenancy or owner authentication. Life Skills activation and migration planning follow pilot validation and separate authorization.
