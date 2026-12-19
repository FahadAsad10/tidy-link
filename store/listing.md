# Chrome Web Store listing: Tidy Link

Copy each block into the matching field of the Chrome Web Store Developer Dashboard.

## Store listing tab

**Name** (from the manifest, read only)
Tidy Link: Clean & Copy Links

**Summary** (from the manifest, max 132 characters)
Strip tracking junk (utm, fbclid, gclid...) from links and copy them as Markdown, rich links, HTML or your own format.

**Description**

```
Links you share are full of junk: ?utm_source=newsletter&utm_medium=email&fbclid=IwAR2x... It makes them long, ugly and quietly tells sites where every click came from.

Tidy Link cleans the link and copies it in the format you are about to paste it into, in one click.

CLEAN
• Removes 70+ tracking parameters: utm_*, fbclid, gclid, msclkid, mc_eid, _hsenc, igshid, YouTube "si", and more
• Unwraps redirect links from Google, Facebook, Instagram, LinkedIn, YouTube and Reddit to the real address
• Shortens Amazon product links to amazon.xx/dp/ID
• Removes "scroll to text" highlights (#:~:text=)
• Keeps the parameters that matter, like page numbers, search terms and YouTube timestamps
• Add your own parameters to remove

COPY AS
1. Clean URL
2. Markdown: [Title](url), for READMEs, notes and docs
3. Rich link: pastes as a titled link in docs, email and chat apps
4. HTML: <a href="url">Title</a>
5. Title + URL on two lines
6. Your own template with {title}, {url}, {domain} and {date}

FAST
• Click the toolbar button, then press 1 to 6 (or Enter for your default)
• Alt+Shift+C copies the current page in your default format, no popup
• Right-click any link or page: Tidy Link → copy as...
• Edit the title before copying

PRIVATE
• Works entirely on your computer, makes no network requests
• No analytics, no ads, no account
• Reads the current tab only when you use it
• Open source: https://github.com/FahadAsad10/tidy-link
```

**Category**: Tools (or Productivity > Tools, depending on the dashboard's list)
**Language**: English

**Graphic assets**
- Store icon: `store/store-icon-128.png`
- Screenshots (1280x800): `store/screenshots/1-clean-and-copy.png` … `5-privacy.png`, upload in that order
- Small promo tile (440x280): `store/promo-small-440x280.png`
- Marquee promo tile (1400x560, optional): `store/promo-marquee-1400x560.png`

**Homepage URL**: https://github.com/FahadAsad10/tidy-link (or https://fahadasad10.github.io/tidy-link/ once that page is live)
**Support URL**: https://github.com/FahadAsad10/tidy-link/issues

## Privacy practices tab

**Single purpose description**
```
Tidy Link removes tracking parameters from the current page's link or a link the user right-clicks, and copies the clean link to the clipboard in a format the user chooses (plain, Markdown, rich link, HTML or a custom template).
```

**Permission justifications**

activeTab
```
Reads the address and title of the tab the user is on, only when the user clicks the toolbar button, presses the keyboard shortcut or uses the right-click menu, so the link can be cleaned and copied.
```

contextMenus
```
Adds "Tidy Link: copy this page" and "Tidy Link: copy this link" to the right-click menu, with a choice of format.
```

scripting
```
After the user right-clicks a link and chooses Tidy Link, a one-line function runs in that tab (granted by activeTab) to read the visible text of that link, so the copied Markdown or rich link has a readable title. It runs only on that user action and only in that tab.
```

storage
```
Saves the user's settings (default format, custom template, extra parameters to remove, on/off switches) and two local counters (links copied, trackers removed).
```

offscreen
```
Creates an offscreen document with the CLIPBOARD reason to write the cleaned link to the clipboard after a keyboard shortcut or right-click menu action, when no extension page is open.
```

clipboardWrite
```
Writes the cleaned, formatted link to the clipboard. This is the extension's single purpose.
```

**Are you using remote code?** No, I am not using remote code.

**Data usage**: tick nothing. Tidy Link collects none of the listed data types.
Then tick all three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL**: https://github.com/FahadAsad10/tidy-link/blob/main/PRIVACY.md
(Same text is also at https://fahadasad10.github.io/tidy-link/privacy.html once the portfolio site update is merged.)

## Distribution tab

- Visibility: Public
- Regions: All regions
- Pricing: Free
