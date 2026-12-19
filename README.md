# Tidy Link

**A Chrome extension that strips tracking junk from links and copies them the way you'll paste them: Markdown, rich titled link, HTML or your own template.**

[![CI](https://github.com/FahadAsad10/tidy-link/actions/workflows/ci.yml/badge.svg)](https://github.com/FahadAsad10/tidy-link/actions/workflows/ci.yml)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-0f9d76)
![No network requests](https://img.shields.io/badge/network%20requests-none-0f9d76)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

![Tidy Link popup: a link with four tracking parameters removed, copied as Markdown](store/screenshots/1-clean-and-copy.png)

## Why

Links you copy and share carry junk like `?utm_source=newsletter&utm_medium=email&fbclid=IwAR2x…`. It makes them long and ugly in a message or a README, and it tells the site where each click came from. Most of the time you also want more than the bare URL: a `[Title](url)` for Markdown, or a titled link that pastes nicely into a doc or an email.

Tidy Link does both in one click.

## What it does

**Cleans**
- Removes 70+ tracking rules: `utm_*`, `fbclid`, `gclid`, `msclkid`, `mc_eid`, HubSpot `_hs*`, `igshid`, LinkedIn `trk`, and more
- Site-aware: removes YouTube's `si` but keeps the `t` timestamp, removes X's `s`/`t` but leaves `?s=` alone on a shop's search page
- Unwraps redirect links from Google, Facebook, Instagram, LinkedIn, YouTube and Reddit
- Shortens Amazon product links to `/dp/ASIN`
- Drops scroll-to-text fragments (`#:~:text=`), keeps normal `#anchors`
- Your own extra parameters, set in Settings

**Copies as**

| # | Format | Example |
| - | ------ | ------- |
| 1 | Clean URL | `https://example.com/post` |
| 2 | Markdown | `[Post title](https://example.com/post)` |
| 3 | Rich link | a titled link (HTML on the clipboard) for docs, email and chat |
| 4 | HTML | `<a href="https://example.com/post">Post title</a>` |
| 5 | Title + URL | two lines, for chat apps |
| 6 | Custom | your template, with `{title}` `{url}` `{domain}` `{date}` |

**Three ways in**
- Toolbar popup: edit the title, then press `1`–`6` (or `Enter` for your default)
- `Alt+Shift+C`: copy the current page in your default format, no popup
- Right-click a page or any link: *Tidy Link → copy as…*

| Formats | Right-click | Settings |
| --- | --- | --- |
| ![](store/screenshots/2-formats.png) | ![](store/screenshots/3-right-click-and-shortcut.png) | ![](store/screenshots/4-settings.png) |

## Privacy

Tidy Link runs entirely in your browser. It makes **no network requests**, has no analytics and no server, and reads the current tab only when you use it (`activeTab`, no host permissions). Full policy: [PRIVACY.md](PRIVACY.md).

## Install

- **Microsoft Edge Add-ons** and **Firefox Add-ons**: submitted, links coming soon
- **Chrome Web Store**: later
- **From source**: download the zip from [Releases](https://github.com/FahadAsad10/tidy-link/releases) (or run `npm run build`), unzip it, open `chrome://extensions`, turn on *Developer mode*, click *Load unpacked* and pick the folder.

## How it's built

```
extension/
  manifest.json      Manifest V3, 6 permissions, no host permissions
  lib/clean.js       URL cleaning + formatting: pure functions, shared by every page and the tests
  background.js      service worker: right-click menus, keyboard shortcut
  offscreen.js       clipboard writes for the worker (a service worker has no DOM)
  popup.*            the toolbar popup
  options.*          settings page with a live "try it" box
tests/
  clean.test.mjs     18 unit tests (node:test)
  e2e.cjs            loads the real extension in Chromium and checks popup copy, settings and the offscreen clipboard
scripts/
  build.sh           manifest check + Web Store zip
  store-assets.cjs   renders the store screenshots and promo tiles from the real popup
  make_icons.py      draws the icon
```

A few decisions worth noting:

- **One module, three places.** The cleaner is a dependency-free ES module, imported by the popup, the options page and the service worker, and tested directly in Node.
- **Clipboard from a service worker.** MV3 workers can't touch the clipboard, so shortcut and menu copies go through an offscreen document. It uses a `copy` event rather than `navigator.clipboard`, because an offscreen page never has focus, and that also lets rich links put both `text/html` and `text/plain` on the clipboard.
- **Minimal permissions.** No `tabs` and no host permissions, so Chrome shows no "read your browsing history" warning. Link text for right-clicked links is read with `scripting` under the one-tab `activeTab` grant that the menu click gives.
- **One codebase, three stores.** Chrome and Edge take the same zip. For Firefox, the build rewrites the manifest (background page instead of service worker, `gecko` id, no data collection declared) and the worker writes the clipboard directly, since Firefox has no offscreen API and doesn't need one.
- **Settings writes are debounced**, because `chrome.storage.sync` allows about 120 writes a minute.

## Develop

```bash
npm ci
npm test          # unit tests
npm run e2e       # end-to-end, needs: npx playwright install chromium
npm run build     # dist/tidy-link-<version>.zip (Chrome + Edge) and dist/tidy-link-firefox-<version>.zip
npm run assets    # store screenshots and promo tiles
```

Release: bump `version` in `extension/manifest.json` and `package.json`, then publish a GitHub release with a `v*` tag. CI tests, builds and attaches the Web Store zip to the release.

## License

MIT © Fahad Asad
