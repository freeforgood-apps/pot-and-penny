# Progress

## What this is
A free web app (project type 1) for picking recipes and getting one shopping list. Everything stays on the device.

- **Repo and web folder:** `pot-and-penny` · **Storage key:** `pot-and-penny-v1` · **Cache prefix:** `pot-and-penny-` · **Backup code prefix:** `POTPENNY1:`. Never rename these, or people lose their data.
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
- **Look** (approved in the plan): cream, deep green, tomato red, Figtree font, light and dark. This is now the shared look for new freeforgood-apps apps.

## Where things stand
Version 0.2.0. Stages 1 and 2 work: recipes, list, store links, your own recipes, and typed prices with totals. **There's no backup yet,** so nothing typed in can move to another device or address. There's also a private preview page, which keeps its own old storage key.

## Next up
1. Backups and restore, automatic copies, the reminder timing.
2. Install and offline: manifest, icons, `sw.js`, About screen.
3. Self-test page, `rebuild.py`, `how-to-update.md`, the tag workflow, full README, then the first release. The repo goes public only after the owner says yes.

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
