# CuffLink

CuffLink is a Chrome MV3 extension, built with WXT and TypeScript. When you press the shortcut (Alt+X) or click the toolbar icon, it injects a script into the active tab. The script finds a Jira issue, a GitHub pull request or issue, or a GitLab merge request or issue on the page, copies a formatted link (rich HTML and plain text) to the clipboard, and shows a result card. User docs are in `README.md`; contributor docs are in `CONTRIBUTING.md`.

## Layout

| Path                                | Content                                                                                                  |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `wxt.config.ts`                     | Manifest: name, permissions, shortcut, icons                                                             |
| `src/entrypoints/background.ts`     | On the shortcut or icon click, injects `copy-issue.js` into the active tab                               |
| `src/entrypoints/copy-issue.ts`     | Injected script; calls `copyCurrentLink`                                                                 |
| `src/lib/run-copy.ts`               | Detect, copy, show the card (wiring only; no unit tests)                                                 |
| `src/lib/detect-*.ts`               | One detector per page type; `detect-copy-link.ts` picks the order                                        |
| `src/lib/format-link.ts`            | Label, plain text and HTML of a `CopyLink`                                                               |
| `src/lib/clipboard.ts`              | Clipboard write with a plain-text fallback                                                               |
| `src/lib/toast.ts`, `theme.ts`      | Result card and its dark or light colors                                                                 |
| `src/lib/fonts.ts`                  | Loads the bundled fonts from extension bytes                                                             |
| `test/`                             | Jest unit tests (jsdom), one file per module                                                             |
| `assets/icon.svg`, `icon-small.svg` | Logo sources: the full logo, and the simpler drawing for 16 and 32 px                                    |
| `public/icon/`, `public/fonts/`     | Icons (rendered by `npm run icons`) and fonts with OFL license files                                     |
| `scripts/render-icons.cjs`          | Icon render code, shared by `scripts/generate-icons.mjs` and `test/icons.test.ts`                        |
| `docs/images/`                      | README images and the GitHub social preview; HTML sources in `docs/images/src/` (steps: CONTRIBUTING.md) |
| `docs/store/`                       | Chrome Web Store listing text and images                                                                 |
| `.github/workflows/`                | `ci.yml` (checks, then the release gate on `main`) and `release.yml` (called by the gate)                |
| `scripts/tag-release.sh`            | Picks the next free `vX.Y.Z` and tags it (tested in `test/tag-release.test.ts`)                          |
| `.agents/skills/`                   | Repo skills `cufflink-verify` and `cufflink-release` (`.claude/skills` links here)                       |
| `.output/chrome-mv3/`               | Build output to load unpacked; git-ignored                                                               |

## Commands

Run from the repo root.

| Task                            | Command                                                                   |
| ------------------------------- | ------------------------------------------------------------------------- |
| Install                         | `npm ci`                                                                  |
| Full check (CI)                 | `npm test` (lint, format check, type coverage 100%, unit tests and build) |
| Unit tests only                 | `npm run test:unit`                                                       |
| Format check                    | `npm run format:check` (fix: `npm run format`)                            |
| Production build                | `npm run build` → `.output/chrome-mv3`                                    |
| Watch build                     | `npm start`                                                               |
| Chrome zip                      | `npm run zip` → `.output/cufflink-<version>-chrome.zip`                   |
| Icons from the SVG logo         | `npm run icons`                                                           |
| Load in Chrome                  | `chrome://extensions` → Developer mode → Load unpacked                    |
| Prove the change in a real page | Repo skill `cufflink-verify`                                              |
| Release                         | Automatic on a merge to `main`; repo skill `cufflink-release` explains it |

## Behavior

- Detector order: GitLab merge request, GitLab issue, GitHub pull request, GitHub issue, then Jira. The code host detectors go first because the Jira detector also reads a key from the tab title.
- Detectors match the URL path, not the host, so self-managed GitLab and GitHub Enterprise work.
- Labels: Jira `ABC-123: Title`; code hosts `my-service!42 | Title` (merge request) or `my-service#42 | Title` (pull request or issue). A label longer than 100 graphemes gets a cut title that ends with `…`; the prefix is never cut.
- The copied URL is the canonical page: `/browse/<key>` for Jira; the overview URL without tab, query or anchor for a code host.
- The title comes from the page heading, else from the tab title without the site suffix. A blank title gives a label with only the prefix.
- A group-level GitLab work item (`/groups/<group>/-/work_items/<iid>`) is not matched.
- Card text (`src/lib/run-copy.ts`): a copy shows the kicker `Cuffed to clipboard`, the label and the URL. No match: kicker `Nothing to cuff`, title `No issue, pull request or merge request on this page`. A failed clipboard write: kicker `Copy failed`, title `Could not write to the clipboard`. Puns stay in the kickers only; error text stays plain. A tab where Chrome blocks injection: a red `!` badge on the icon for 2 seconds.
- Icons: `npm run icons` renders the SVGs with `@resvg/resvg-js` (code in `scripts/render-icons.cjs`). `public/icon/16.png` and `32.png` come from `assets/icon-small.svg` (larger links whose round tips, cream outline included, reach into the corners with no cut at the square edge, a navy band of 2 px at 16 px, a larger slot, a see-through gap where the links cross, a cream outline and a brighter rim and enamel for dark toolbars, no gloss, no slot bevel); `48.png` and `128.png` come from `assets/icon.svg` (a see-through gap at both crossings, so the links read as over and under). After an SVG change, run `npm run icons`, check each PNG by eye on a light and a dark toolbar, and commit the PNGs. `test/icons.test.ts` fails when a committed PNG does not match a fresh render.
- The clipboard gets `text/html` and `text/plain`. Without `ClipboardItem`, a plain-text fallback runs.
- Permissions stay `activeTab`, `scripting` and `clipboardWrite`. Do not add host permissions.

## Rules

- Use made-up names only in examples, tests, fixtures and docs: `ABC-123`, `octo-org/my-service`, `group/project`, `example.com`. Never paste real URLs, keys or titles.
- Keep the extension free of one person's or one team's conventions: no fixed hosts, project keys or account names.
- Page logic stays in pure modules under `src/lib/` with unit tests. Entry points and `run-copy.ts` hold only the wiring.
- Every change adds or updates unit tests. `npm test` must pass.
- Every exported function, type and constant has a JSDoc block.
- Commits: Conventional Commits with a scope. Pull requests merge with a merge commit, never a squash.
- A merge to `main` is a release: CI tags and publishes every merge whose checks pass. Nobody tags or publishes by hand. `release.yml` keeps `workflow_call` as its only trigger, and `release-gate` needs every check job (`test/release-workflows.test.ts`).

## Definition of done

A change is done when:

- `npm test` passes; CI runs the same command.
- New or changed behavior has unit tests.
- A behavior change passes the repo skill `cufflink-verify`.
- The pull request into `main` is merged with a merge commit. That merge is the release: CI publishes it, with no tag or release by hand.

## Skills

- `cufflink-verify` (`.agents/skills/cufflink-verify/SKILL.md`): run the checks, build, and prove the copy and the card in a headless browser on a made-up page. Run it after a behavior change.
- `cufflink-release` (`.agents/skills/cufflink-release/SKILL.md`): how a merge to `main` releases a version, how to ship a minor or major version, and how to watch a release.
