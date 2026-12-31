# Progress

## What this is
A free web app (project type 1) for picking recipes and getting one shopping list. Everything stays on the device.

- **Repo and web folder:** `pot-and-penny` · **Storage key:** `pot-and-penny-v1` · **Cache prefix:** `pot-and-penny-` · **Backup code prefix:** `POTPENNY1:`. Never rename these, or people lose their data. Also stored: `-copies` (daily copies), `-backup` (when the last backup was, changes since) and `-damaged` (set-aside data), each after the storage key.
- The whole app is `index.html`, with the font built in. Run the toolkit's `lock.py index.html` after every script edit.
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
- **The preview page is built from `index.html`** with four changes: no CSP line, `KEY` is `food-tool-preview-v1`, `PREVIEW` is true (hides the file buttons, which its frame blocks), and its own search description. Its backup codes work in the real app.
- **Look** (approved in the plan): cream, deep green, tomato red, Figtree font, light and dark. This is now the shared look for new freeforgood-apps apps.

## Where things stand
Version 0.3.0. Stages 1 to 3 work: recipes, list, store links, your own recipes, typed prices with totals, and backups with restore, daily copies and reminders. Not tested on a real iPhone; the share sheet there is the main unknown. The private preview page has 0.3.0 too.

## Next up
1. Install and offline: manifest, icons, `sw.js`, About screen.
2. Self-test page, `rebuild.py`, `how-to-update.md`, the tag workflow, full README, then the first release. The repo goes public only after the owner says yes.

**Security settings to turn on the day the repo goes public** (GitHub's free plan doesn't offer them on a private repo, or they only matter once it's public):
- A ruleset on `main` that blocks deleting it and force pushes
- Secret scanning with push protection
- Private vulnerability reporting (`SECURITY.md` points people to it)
- Code scanning (CodeQL default setup)
- **Enforce HTTPS** in Pages

Already on (checked 2026-12-30): dependency graph, Dependabot, vulnerability and malware alerts, security updates. Actions are limited to GitHub's own and this org's, must be pinned to a full commit, and get read-only access.

**Done when:**
- You can pick a recipe, tap once, and get a checklist, then open any ingredient at either store. *(Built; the Walmart link still needs a real tap.)*
- Your recipes, prices and checkmarks are still there after you close it, even offline.
- You can save a backup as a file or a code, wipe the app, and get every recipe, price and checkmark back. *(Checked in headless Chrome.)*
- If something goes wrong, you can go back to a copy from one of the last 3 days you opened it, in two taps. *(Checked in headless Chrome.)*
