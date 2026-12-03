<p align="center">
  <img src="public/icon/128.png" alt="CuffLink icon: two interlocked chain links, each a navy enamel cufflink face with a gold rim" width="128">
</p>

<h1 align="center">CuffLink</h1>

<p align="center"><strong>Off-the-cuff sharing, buttoned-up links.</strong></p>

<p align="center">A Chrome extension that copies Jira, GitHub and GitLab links with their issue key and title, in one shortcut (<code>Alt+X</code>). Paste <code>ABC-123: Fix login timeout</code> instead of a bare URL.</p>

<p align="center">
  <a href="https://github.com/joboyx/cufflink/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/joboyx/cufflink/ci.yml?branch=main&label=CI" alt="CI status"></a>
  <a href="https://github.com/joboyx/cufflink/releases/latest"><img src="https://img.shields.io/github/v/release/joboyx/cufflink?label=release" alt="Latest release"></a>
  <a href="https://github.com/joboyx/cufflink/releases"><img src="https://img.shields.io/github/downloads/joboyx/cufflink/total?label=downloads" alt="Total downloads of the release zips"></a>
  <a href="https://github.com/joboyx/cufflink/commits/main"><img src="https://img.shields.io/github/last-commit/joboyx/cufflink/main" alt="Last commit on main"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
</p>

<p align="center">
  <a href="https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3"><img src="https://img.shields.io/badge/Chrome-MV3%20extension-4285f4.svg?logo=googlechrome&logoColor=white" alt="Chrome MV3 extension"></a>
  <a href="#what-it-copies"><img src="https://img.shields.io/badge/works%20with-Jira%20%C2%B7%20GitHub%20%C2%B7%20GitLab-6f42c1.svg" alt="Works with Jira, GitHub and GitLab"></a>
  <a href="#permissions"><img src="https://img.shields.io/badge/host%20access-none-2ea44f.svg" alt="Host access: none"></a>
  <a href="PRIVACY.md"><img src="https://img.shields.io/badge/data%20collected-none-2ea44f.svg" alt="Data collected: none"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/TypeScript-100%25%20typed-3178c6.svg?logo=typescript&logoColor=white" alt="TypeScript, 100% type coverage"></a>
</p>

<p align="center">
  <a href="#install"><strong>Install</strong></a> ·
  <a href="#features">Features</a> ·
  <a href="#what-it-copies">What it copies</a> ·
  <a href="#permissions">Privacy</a> ·
  <a href="#faq">FAQ</a>
</p>

![Two chat messages from "sam" that say "Can you review this?". The message marked BEFORE holds the bare URL "https://github.com/octo-org/my-service/pull/42". Between them are the keys Alt + X and "then paste". The message marked AFTER holds the link "my-service#42 | Add retry to upload".](docs/images/hero.png)

## Why

A bare URL turns up to the meeting in pyjamas. Nobody knows what it is until they open it.

Typing a link with its key and title by hand is slow. CuffLink does it with one shortcut. It copies rich text for apps that keep links, and plain text for apps that do not.

## Features

- **One shortcut.** Press `Alt+X` (`Option+X` on Mac) or click the toolbar icon. CuffLink copies the link of the issue, pull request or merge request on the page.
- **Rich text and plain text.** A normal paste gives the label as a link. Paste as plain text gives the same label with no link.
- **Any host.** CuffLink matches the URL path, not the host. It works on github.com and GitHub Enterprise, on gitlab.com and self-managed GitLab, and on any Jira site.
- **Clean URLs.** For a Jira issue, the link is always the browse URL, not the board URL. On a board, CuffLink uses the selected or focused card. From any tab of a pull request, merge request or issue, the link is the overview URL, without the tab, query or anchor.
- **Long titles.** A label longer than 100 characters gets a cut title that ends with `…`. The `ABC-123`, `my-service!42` or `my-service#42` part is never cut, and the link target stays the full URL.
- **Result card.** After each copy, a card in the bottom-right corner shows the result, in Tokyo Night colors on a dark page and Tokyo Day colors on a light page.
- **Private by design.** No host permissions, no network requests, no stored data. CuffLink runs only when you ask it to.

## What it copies

| Page                      | Label example            | Link target, on the same host           |
| ------------------------- | ------------------------ | --------------------------------------- |
| Jira issue                | `ABC-123: Title`         | `/browse/ABC-123`                       |
| Jira board, selected card | `ABC-123: Title`         | `/browse/ABC-123`                       |
| GitHub pull request       | `my-service#42 \| Title` | `/octo-org/my-service/pull/42`          |
| GitHub issue              | `my-service#42 \| Title` | `/octo-org/my-service/issues/42`        |
| GitLab merge request      | `my-service!42 \| Title` | `/group/my-service/-/merge_requests/42` |
| GitLab issue              | `my-service#42 \| Title` | `/group/my-service/-/issues/42`         |
| GitLab work item          | `my-service#42 \| Title` | `/group/my-service/-/work_items/42`     |

Paste as plain text:

| Where                            | Keys                                           |
| -------------------------------- | ---------------------------------------------- |
| Windows                          | Ctrl+Shift+V                                   |
| macOS Cocoa apps                 | Option-Shift-Command-V (Paste and Match Style) |
| Google Docs and similar web apps | Command-Shift-V (paste without formatting)     |

The result card on a dark GitHub page and on a light Jira page:

![A dark pull request page titled "Add retry to upload #42" in the made-up repo octo-org/my-service. Over the page, a dark card reads "CUFFED TO CLIPBOARD", then "my-service#42 | Add retry to upload", then the URL "http://git.example.test/octo-org/my-service/pull/42".](docs/images/copied-card.png)

![A light issue page for the made-up issue ABC-123 "Fix login timeout". Over the grey activity area at the bottom, a light card reads "CUFFED TO CLIPBOARD", then "ABC-123: Fix login timeout", then the URL "http://git.example.test/browse/ABC-123".](docs/images/copied-card-jira.png)

## Install

Download the latest release zip. You do not need to clone the repo or run a build.

1. Open the [latest GitHub Release](https://github.com/joboyx/cufflink/releases/latest).
2. Download the Chrome zip.
3. Unzip the file.
4. Open `chrome://extensions`.
5. Enable Developer mode.
6. Choose Load unpacked and select the unzipped folder.

### Upgrading from Jira Link Copy

CuffLink is the new name of Jira Link Copy. The new release loads as a new extension, so do these steps once:

1. Open `chrome://extensions` and remove Jira Link Copy.
2. Load the CuffLink folder as in [Install](#install).

Remove the old extension first. Chrome does not give a shortcut to an extension when another extension already uses it, so CuffLink gets Alt+X only when Jira Link Copy is gone. A shortcut that you changed for Jira Link Copy does not carry over: set it again in `chrome://extensions/shortcuts`.

## Shortcut

Default: Alt+X (Option+X on Mac). Change the shortcut in `chrome://extensions/shortcuts`.

Click the toolbar icon to copy the same way.

## Permissions

| Permission       | Why                                                                      |
| ---------------- | ------------------------------------------------------------------------ |
| `activeTab`      | Read the active tab, only after you press the shortcut or click the icon |
| `scripting`      | Inject the copy script into that tab                                     |
| `clipboardWrite` | Write the link to the clipboard                                          |

CuffLink does not request host access to any site. It collects, stores and sends no data; see the [privacy policy](PRIVACY.md).

## FAQ

### How do I copy a Jira issue link with its key and title?

Open the issue, or select its card on a board, and press `Alt+X`. Paste gives `ABC-123: Fix login timeout`, linked to `/browse/ABC-123`.

### How do I copy a GitHub pull request link with its title?

Open the pull request on any tab (Conversation, Commits, Files changed) and press `Alt+X`. Paste gives `my-service#42 | Add retry to upload`, linked to the overview URL. GitHub issues and GitLab merge requests, issues and work items work the same way.

### Does it work with GitHub Enterprise, self-managed GitLab and Jira on my own domain?

Yes. CuffLink reads the URL path, not the host, so it needs no setup for a custom domain.

### Why does my paste show the label with no link?

The app took the plain text version, or you used paste as plain text. Apps that keep links (most chat, docs and mail apps) get the label as a link.

### Does CuffLink read my pages or send data anywhere?

No. It reads only the active tab, only when you press the shortcut or click the icon, and it makes no network requests. See [Permissions](#permissions) and the [privacy policy](PRIVACY.md).

### Can I change the shortcut?

Yes, in `chrome://extensions/shortcuts`.

## Limitations

- **Active tab only, on request.** CuffLink acts only on the active tab, and only when you press the shortcut or click the toolbar icon.
- **Title fallback.** The title comes from the page heading. When the page has no heading yet, the title comes from the tab title. When the tab title has no usable title, the label is only the key, such as `ABC-123`.
- **No group-level GitLab work items.** A work item at the group level (`/groups/<group>/-/work_items/42`, such as an epic) is not supported.
- **No match.** On a page with no issue, pull request or merge request, the card shows `Nothing to cuff`.
- **Browser pages.** Chrome does not let an extension run on its own pages, such as `chrome://` pages. There, the toolbar icon shows a red `!` badge for 2 seconds.

## Develop

Requires Node 20 or newer (`.nvmrc` pins 22).

1. Run `npm ci`.
2. Run `npm run build`.
3. In `chrome://extensions`, choose Load unpacked and select `.output/chrome-mv3`.

`npm start` builds in watch mode. `npm test` runs lint, type coverage, unit tests and the build. The full command list and the code layout are in [CONTRIBUTING.md](CONTRIBUTING.md).

### Release

Every merge to `main` whose checks pass publishes the next patch release from the latest tag, with the Chrome zip attached. Nobody tags by hand.

The `package.json` version is the base. A pull request that raises it releases that version instead:
`npm version X.Y.0 --no-git-tag-version`.

## Fonts and acknowledgements

The card uses [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) and [IBM Plex Sans](https://github.com/IBM/plex). They are bundled in `public/fonts` because many Jira sites block web font hosts. Both fonts use the [SIL Open Font License 1.1](https://openfontlicense.org). License files: [`public/fonts/OFL-JetBrainsMono.txt`](public/fonts/OFL-JetBrainsMono.txt) and [`public/fonts/OFL-IBMPlexSans.txt`](public/fonts/OFL-IBMPlexSans.txt).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Bug reports and ideas are welcome in [Issues](https://github.com/joboyx/cufflink/issues).

## Security

To report a security problem, see [SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).

<p align="center">If CuffLink saves you a few clicks, a star on GitHub helps other people find it.</p>
