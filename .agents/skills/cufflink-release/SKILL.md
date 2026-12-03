---
name: cufflink-release
description: Explains and watches the release of CuffLink. Every merge to main whose checks pass is released by CI; a pull request that raises the package.json version releases that version. Picks the version bump for a pull request, watches the CI run of a merge, and checks the GitHub Release and its Chrome zip. Use when asked how a release works, how to ship a minor or major version, or why a release did not appear.
---

# cufflink-release

A merge to `main` is a release. Nobody tags or publishes by hand: do not push a tag, do not create or edit a GitHub Release, and do not change the workflows to force a release.

## How the automation works

| Step | Where                                  | What happens                                                                                                                                                                                               |
| ---- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Push to `main` (a merged pull request) | `ci.yml` runs the `test` check.                                                                                                                                                                            |
| 2    | `ci.yml` job `release-gate`            | Runs only after every check passed, and only while the tested commit is still the tip of `main`. When a newer merge landed, it skips; the newer run releases.                                              |
| 3    | `ci.yml` job `release` → `release.yml` | `scripts/tag-release.sh`: skip when `HEAD` already has a `v*` tag; else start at the `package.json` version and bump the patch past every taken tag. Makes the annotated tag `vX.Y.Z` locally.             |
| 4    | `release.yml`                          | Sets the version in `package.json` (not committed), `npm run zip`, checks that the zip's manifest has the tag version, pushes the tag, then publishes the GitHub Release with the zip and generated notes. |

`release.yml` has no trigger of its own (`workflow_call` only). `test/release-workflows.test.ts` and `test/tag-release.test.ts` guard the chain. CI never commits: `package.json` on `main` holds the base version only, and patch releases do not change it.

## Pick the version for a pull request

| Change since the last tag       | Bump  | What to do                                     |
| ------------------------------- | ----- | ---------------------------------------------- |
| Fixes only                      | patch | Nothing. The merge releases the next patch.    |
| New behavior, old behavior kept | minor | Raise the version in the pull request (below). |
| Removed or changed behavior     | major | Raise the version in the pull request (below). |

```sh
git fetch origin --tags
git describe --tags --abbrev=0 origin/main
npm version X.Y.0 --no-git-tag-version
npm test
git add package.json package-lock.json
git commit -m "chore(release): vX.Y.0"
```

When the pull request merges, the release job finds no `vX.Y.0` tag and releases `X.Y.0`. Merge only on the owner's yes, with a merge commit (never a squash).

## Watch a release

```sh
gh run list --workflow ci.yml --branch main --limit 3
gh run watch <run id> --exit-status
gh release view --json tagName,isDraft,assets,url --jq '{tag: .tagName, draft: .isDraft, url: .url, assets: [.assets[].name]}'
```

Pass: the tag is the expected `vX.Y.Z`, `draft` is `false`, and the assets list one Chrome zip (`cufflink-X.Y.Z-chrome.zip`).

## When no release appears

| Symptom                                    | Cause and fix                                                                                                                                             |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `release-gate` and `release` skipped       | A check failed, or a newer merge landed first (its run releases). Fix the check in a new pull request.                                                    |
| `release` failed before `Push the tag`     | No tag and no release reached GitHub. Fix the cause in a new pull request; its merge releases.                                                            |
| The tag exists but the Release step failed | Re-run the failed jobs (`gh run rerun <run id> --failed`): the release job finds the tag with no Release and publishes it. Do not tag or publish by hand. |

Never delete or move a published tag, and never force-push, without the owner's explicit yes.

## Learned gotchas

When a step in this skill fails or misleads and you verify the fix in the same session, add one dated line here: the symptom, then the fix. When gotchas collect around one cause, fix the cause in the tool and delete them.
