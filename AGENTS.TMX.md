# Cli-Proxy-API-Management-Center (tokenmaxx fork)
Kind: code · Shape: single · Stack: react · Git mode: trunk

`vivinmeth/Cli-Proxy-API-Management-Center` ("CPAMC"), our fork of
`router-for-me/Cli-Proxy-API-Management-Center`: the management UI of the tokenmaxx home proxy,
shipped as one `management.html`. `AGENTS.md` is upstream's file and its rules still apply (bun,
seven-locale i18n, `bun run verify`, single-file build); this overlay adds the fork's rules and wins
where they conflict. It stays a separate file so upstream merges don't conflict.

## Map

Work happens in the `Cli-Proxy-API-Management-Center/` submodule of the umbrella repo
`~/workspace/vivinmeth/repos/tokenmaxx-proxy`. Its `AGENTS.md` and `wiki/` hold the machine,
ports, Dokploy and secrets; read `../AGENTS.md` before anything that touches releases or prod. The
separate clone at `~/workspace/vivinmeth/repos/Cli-Proxy-API-Management-Center` is parked: don't
work there (`../wiki/parked-fork-clones.md`).

**New fork-only code goes under `src/tmx/`**; call sites in upstream files only import from there.
Our changes, which must keep working:

- **Ledger quota view** (the default view on Quota Management): `src/features/quota/`,
  `ledgerModel.ts`, `emailMask.ts`. The Claude summary card leads with the 5-hour + general 7-day
  windows (`LEDGER_HEADLINE_WINDOWS`); Fable and other model-scoped buckets sit in the collapsed
  extras.
- **`reset-soonest`** routing strategy, in the Config Panel and on upstream's Routing board
  (`src/tmx/routing/`): the board reads and shows it as itself, previews no split (it can't see
  reset times) and never rewrites the stored strategy. Tests: `tests/tmxRoutingStrategy.test.ts`.
- **TokenMAXX Proxy branding + environment pill** (`src/tmx/`: `brand.ts` = name, inline SVG logo,
  `resolveDeployEnv`; `EnvPill.tsx`; `useEnvDocumentTitle.ts`), used by `MainLayout`, `LoginPage`,
  `SystemPage`, `main.tsx`; the login brand panel is our wordmark (`LoginWordmark.tsx`), not
  upstream's dot-matrix hero. The pill shows the **API base being managed**, not the page origin
  (dev UI → prod backend says PROD). Keep `LOGO_SVG` in sync with the umbrella's `assets/logo.svg`.
- **Request History** (`src/tmx/requests/`, route `/requests`, Observe group): reads
  `/v8/management/tmx/requests*`. Strings under `tmx_requests.*`.
- **Reset credits** on the Ledger (`src/tmx/resets/`): reads `/v8/management/tmx/resets` and renders
  nothing when the backend lacks it. `QuotaLedger.tsx` only carries the mount points; the Cards view
  keeps upstream's reset UI. Strings under `tmx_resets.*`; tests in `tests/tmxResets.test.ts`.
  `../wiki/reset-credits.md`.
- **Hidden upstream features** (`src/tmx/hiddenFeatures.ts`): the Codex "spend credits after
  limit" switch, the Copilot quota panel and sign-in tile, and the AIcodemirror partner card
  stay off. Each flag guards the one list or hook that shows it; upstream's files stay in place.
  Turn one on only with Vivin's go. Tests: `tests/tmxHiddenFeatures.test.ts`.
- **Update check** (`src/tmx/versions.ts`): the System page counts a `-tokenmaxx.N` or git-describe
  backend build of the latest upstream tag as current, not as a prerelease of it.
- Details: `../wiki/ui-ledger-and-releases.md`, `../wiki/observability-plan.md`.

## Done

```sh
export PATH=$HOME/.bun/bin:$PATH          # `bun run verify` calls `bun` by name
bun install --frozen-lockfile
bun run verify                            # tests + lint + build; required before handing off
```

Then look at the changed route on the dev UI (it runs as the user service `tokenmaxx-dev-ui`, Vite
HMR on :5173, so edits show live): log in at `http://alien.vin:5173` with API address
`alien.vin:8317` and the dev management key (`../.dev-keys`). T3's preview browser is blocked by
AppArmor on this host; take screenshots with the Playwright scripts in
`~/.local/share/tokenmaxx-shot/` (`../wiki/dev-environment.md`).

## Project rules

- **Main is published:** never rebase or force-push it. `git submodule update` leaves a detached
  HEAD: `git checkout main` and `git pull --ff-only` before committing. After pushing, commit the
  new pointer in the umbrella (`git add Cli-Proxy-API-Management-Center`) and push.
- **Upstream:** remote `upstream` = `router-for-me/Cli-Proxy-API-Management-Center` (add it if
  missing). Sync by merge, not rebase (`../wiki/upstream-sync.md`). Fork-only guidance goes here,
  never in upstream's `AGENTS.md`.
- **`CLAUDE.md`** is git-ignored upstream; ours is force-tracked (`git add -f`) and only imports
  `AGENTS.md` and this file. This overrides upstream's note that `CLAUDE.md` mirrors `AGENTS.md`.
- **Reset-credit verdicts and summary come from the backend** (shared with fleet): don't recompute
  them here; `src/tmx/resets/model.ts` only adapts them and lays out the timeline.
- **Product names aren't translated;** upstream's "CLI Proxy API" strings that mean the backend
  stay. New strings go in all 7 locales (English text is fine in `tr.json`).
- **Dev server:** don't start Vite with `nohup`/`setsid` from your shell (T3 kills the session's
  processes when it ends); restart it with `../scripts/dev-services.sh restart ui` (logs:
  `/tmp/tokenmaxx-ui.log`).
- **Git identity** is set locally (`Vivin Meth <vivinmeth@surkyl.com>`); never change global git
  config.

## Tools

**Releases** (how UI changes reach prod): prod downloads `management.html` from this fork's
**latest GitHub release**. Tag scheme `vX.Y.Z-tokenmaxx.N`: `VERSION=<tag> bun run build`, publish
`dist/index.html` as the `management.html` asset, mark the release latest, then reload both proxy
apps (`../AGENTS.md` § Tools). Full steps: `../wiki/ui-ledger-and-releases.md`.

Secret locations: `../AGENTS.md` § Project rules. Skill: `react`.
