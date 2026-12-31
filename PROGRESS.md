# Progress

## What this is
A free web app (project type 1) for picking recipes and getting one shopping list. Everything stays on the device.

- **Repo and web folder:** `pot-and-penny` · **Storage key:** `pot-and-penny-v1` · **Cache prefix:** `pot-and-penny-` · **Backup code prefix:** `POTPENNY1:`. Never rename these, or people lose their data. Also stored: `-copies` (daily copies), `-backup` (when the last backup was, changes since), `-damaged` (set-aside data) and `-install` (said no thanks to the install card), each after the storage key.
- The whole app is `index.html`, with the font built in. Run the toolkit's `lock.py index.html` after every script edit.
- `sw.js` keeps the app working offline. Its `VERSION` always equals `APP_VERSION` (a test checks), and every new file the app needs goes in its `FILES`.
- The PNG icons are drawn from `icon.svg`.
- Tests: `node --test logic.test.mjs`

## Decisions
- **Never fetch store prices.** Walmart's and Target's terms don't allow automated collecting, so the app only links to their search pages. Prices are typed in by the person and stay on their device. Paid lookup services scrape too, so they're out.
- **The list adds up in 48ths** (48 = 1 cup, 1 onion, 1 can), so quarters, thirds and teaspoons stay exact. Built-in recipes are still written in quarters. Saved data is version 2 because of this; version 1 converts by itself.
- **Your own recipes keep the lines as typed.** The app reads them fresh each time, so a better reader helps old recipes too. Lines it knows join the built-in item; the rest get their own line under Other.
- **Diet tags on your own recipes are ticked by hand,** since the app can't know what's in them.
- **A price is for one pack,** and the total counts whole packs (meat priced by the pound is the exception). `PACKS` holds the usual sizes, which are rough, and people can change them.
- **Kitchen staples stay out of the totals,** and the screen says so. The two stores are only compared on items priced at both.
- **Diet tags are worked out from the ingredients,** never typed by hand. "High protein" means about 25 g or more a serving, from rough numbers.
- **A checked item comes back** if more of it is needed.
- **No password on backups** (the owner's choice): they hold recipes and grocery prices, nothing like money accounts.
- **Backups open from the header,** not a fourth tab (the owner's choice).
- **Checkmarks, filters and half-typed recipes don't count as changes** for the reminders, or one shopping trip would set them off. They're still in the backup.
- **Reminders only appear when the app opens or a tab changes,** so the page never jumps under a finger.
- **A daily copy is how things were before that day's first change,** so a mistake today can be undone from today's copy. The first copy comes the second day the app is used. When space runs out, the oldest copies go first, and one is always kept.
- **Damaged or newer saved data stops all saving** until the person picks a copy, a backup or a fresh start.
- **The preview page is built from `index.html`** with five changes: no CSP line, no install tags (between the `install` comments), `KEY` is `food-tool-preview-v1`, `PREVIEW` is true (hides the file buttons, installing and offline, which its frame blocks), and its own search description. Its backup codes work in the real app.
- **The manifest `id` is `/pot-and-penny/`, never `./`.** Browsers read it from the top of the web address, so `./` would give every app on freeforgood-apps.github.io the same id (checked in Chrome). Never change it.
- **The page is network-first with a 4-second limit,** then the saved copy, since stores often have weak signal. A site error (500 or 404) also opens the saved copy.
- **A new `sw.js` takes over right away.** That's safe because the app is one file, and nothing reloads by itself, so typing is never lost.
- **One card at a time,** and a backup reminder beats the install card. The install card waits until something is saved, and only appears when the app opens or a tab changes.
- **On an empty iPhone Home Screen app,** the card offers to paste a backup code, because Safari's data doesn't come along.
- **The iPhone status bar keeps its normal style,** so the clock stays readable when the page scrolls.
- **Look** (approved in the plan): cream, deep green, tomato red, Figtree font, light and dark. This is now the shared look for new freeforgood-apps apps.

## Where things stand
Version 0.4.0. Stages 1 to 4 work: recipes, list, store links, your own recipes, typed prices with totals, backups with restore, daily copies and reminders, and install, offline and the About screen. Not tested on a real iPhone; the share sheet and the Home Screen app there are the main unknowns. The private preview page has 0.4.0 too, without install or offline.

## Next up
1. Self-test page (add its link to About, and let `sw.js` keep it offline), `rebuild.py`, `how-to-update.md`, the tag workflow, full README, change "Preview" to "Version" in the footer, then the first release. The repo goes public only after the owner says yes.

**Security settings to turn on the day the repo goes public** (GitHub's free plan doesn't offer them on a private repo, or they only matter once it's public):
- A ruleset on `main` that blocks deleting it and force pushes
- Secret scanning with push protection
- Private vulnerability reporting (`SECURITY.md` points people to it)
- Code scanning (CodeQL default setup)
- **Enforce HTTPS** in Pages

Already on (checked 2026-12-30): dependency graph, Dependabot, vulnerability and malware alerts, security updates. Actions are limited to GitHub's own and this org's, must be pinned to a full commit, and get read-only access.

**Done when:**
- You can pick a recipe, tap once, and get a checklist, then open any ingredient at either store. *(Built; the Walmart link still needs a real tap.)*
- Your recipes, prices and checkmarks are still there after you close it, even offline. *(Checked in headless Chrome.)*
- You can add it to your Home Screen from the steps in About, and open it with no internet. *(Offline checked in headless Chrome; adding it needs the live site.)*
- You can save a backup as a file or a code, wipe the app, and get every recipe, price and checkmark back. *(Checked in headless Chrome.)*
- If something goes wrong, you can go back to a copy from one of the last 3 days you opened it, in two taps. *(Checked in headless Chrome.)*
