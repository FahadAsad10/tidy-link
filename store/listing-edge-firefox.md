# Edge Add-ons and Firefox Add-ons listing text

The long description is the same one as in `listing.md` (the "Description" block). Below is everything that differs per store.

---------------------------------------------------------------------------
## Microsoft Edge Add-ons (Partner Center)

Package: `tidy-link-1.0.0.zip` (the same zip as Chrome)

**Availability**: Public · all markets

**Properties**
- Category: **Productivity**
- Privacy policy required? Answer **No** (it collects no personal data), but still paste the URL:
  https://github.com/FahadAsad10/tidy-link/blob/main/PRIVACY.md
- Website: https://github.com/FahadAsad10/tidy-link
- Support contact: https://github.com/FahadAsad10/tidy-link/issues
- Mature content: No

**Store listings → English**
- Description: paste the long description from `listing.md`
- Short description:
```
Strip tracking junk (utm, fbclid, gclid...) from links and copy them as Markdown, rich links, HTML or your own format.
```
- Extension store logo: `store/store-logo-300.png`
- Small promotional tile (440x280): `store/promo-small-440x280.png`
- Large promotional tile (1400x560): `store/promo-marquee-1400x560.png`
- Screenshots (1280x800): the 5 files in `store/screenshots/`
- Search terms (max 7): `clean links`, `remove utm`, `tracking parameters`, `copy link markdown`, `url cleaner`, `copy as markdown`, `privacy`

**Notes for certification**
```
Tidy Link cleans tracking parameters from a link and copies it in a chosen format. No network requests, no remote code, no data collection.
How to test: open any page whose address has ?utm_source=test&fbclid=abc, click the Tidy Link toolbar icon, press 2, and paste: you get a Markdown link without the tracking parameters. Right-click any link for "Tidy Link: copy this link". Alt+Shift+C copies the current page.
Permissions: activeTab (read current tab URL/title on user action), contextMenus (right-click menu), scripting (read the right-clicked link's text in that tab only), storage (settings), offscreen + clipboardWrite (write to the clipboard after a shortcut or menu click).
Source code: https://github.com/FahadAsad10/tidy-link
```

---------------------------------------------------------------------------
## Firefox Add-ons (addons.mozilla.org)

Package: `tidy-link-firefox-1.0.0.zip` (the Firefox build, NOT the Chrome zip)

**Distribution**: "On this site" (listed on addons.mozilla.org)

**Source code question**: "Do you need to submit source code?" → **No**. The code is not minified, bundled or generated; the zip is the source.

**Describe add-on**
- Name: Tidy Link: Clean & Copy Links
- Add-on URL: `tidy-link`
- Summary (max 250 characters):
```
Strip tracking junk (utm, fbclid, gclid and 70+ more) from links, unwrap redirect links, and copy the clean link as Markdown, a rich titled link, HTML or your own template. Works offline, collects nothing.
```
- Description: paste the long description from `listing.md`
- Categories: **Privacy & Security** and **Other** (or Tabs if Other isn't offered)
- Support website: https://github.com/FahadAsad10/tidy-link/issues
- License: **MIT License**
- This add-on has a privacy policy: tick it and paste the text of `PRIVACY.md` (AMO wants the text itself, not a link)
- Notes to reviewer:
```
No remote code, no minification, no network requests, no data collection (data_collection_permissions: none).
The background script contains a code path for Chrome's offscreen API (used only when chrome.offscreen exists); in Firefox it is skipped and the background page writes to the clipboard directly with navigator.clipboard.
Test: open a page with ?utm_source=test&fbclid=abc in the URL, click the toolbar icon, press 2, paste. Right-click a link for the "Tidy Link: copy this link" menu.
Source: https://github.com/FahadAsad10/tidy-link
```

**After upload**: add the icon (`store/store-icon-128.png`) and the 5 screenshots from `store/screenshots/` on the "Edit listing" page.
