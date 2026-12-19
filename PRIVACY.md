# Tidy Link privacy policy

_Last updated: 19 December 2026_

Tidy Link is a Chrome extension that removes tracking parameters from links and copies them in the format you choose. It is built to work without collecting anything about you.

## What the extension reads

- **The current tab's address and title**, only at the moment you click the Tidy Link button, press its keyboard shortcut or choose it from the right-click menu. Chrome's `activeTab` permission limits this to the one tab you acted on.
- **The text of a link you right-click**, so the copied link can carry a readable title. This is read from the page once, at the moment you choose the menu item.

These are used on your computer to build the text that goes to your clipboard. They are not stored, logged or sent anywhere.

## What the extension stores

- **Your settings** (default format, custom template, extra parameters to remove, on/off switches), saved with `chrome.storage.sync`. If you are signed in to Chrome with sync on, Google syncs these settings between your own browsers, as it does for all extensions.
- **Two counters** (links copied and trackers removed), saved with `chrome.storage.local` on your computer only, to show the "trackers removed so far" line.

No browsing history, page content, links or titles are stored.

## What the extension sends

Nothing. Tidy Link makes no network requests. It has no analytics, no ads, no remote code and no server. It does not sell, share or transfer any data to anyone.

## Permissions and why they are needed

| Permission | Why |
| --- | --- |
| `activeTab` | Read the address and title of the tab you are on, only when you use the extension. |
| `contextMenus` | Add "Tidy Link: copy this page / this link" to the right-click menu. |
| `scripting` | After you right-click a link, read that link's visible text in the tab you clicked, so the copy has a title. Runs only in that tab, only then. |
| `storage` | Save your settings and the two local counters. |
| `offscreen` | Write to the clipboard after a keyboard shortcut or menu click, when no popup is open. |
| `clipboardWrite` | Put the cleaned link on your clipboard. |

## Removing your data

Uninstalling the extension deletes its settings and counters. You can also reset them by removing and re-adding the extension.

## Changes and contact

If this policy changes, the new version will be published at this address with a new date. Questions: open an issue at https://github.com/FahadAsad10/tidy-link/issues
