# Progress

## What this is
A free web app (project type 1) for picking recipes and getting one shopping list. Everything stays on the device.

- **Repo and web folder:** `pot-and-penny` · **Storage key:** `pot-and-penny-v1` · **Cache prefix:** `pot-and-penny-` · **Backup code prefix:** `POTPENNY1:`. Never rename these, or people lose their data.
- The whole app is `index.html`, with the font built in. Run the toolkit's `lock.py index.html` after every script edit.
- Tests: `node --test logic.test.mjs`

## Decisions
- **Never fetch store prices.** Walmart's and Target's terms don't allow automated collecting, so the app only links to their search pages. Prices are typed in by the person and stay on their device. Paid lookup services scrape too, so they're out.
- **Amounts are whole quarters** (4 = 1 cup), so totals are always exact.
- **Diet tags are worked out from the ingredients,** never typed by hand. "High protein" means about 25 g or more a serving, from rough numbers.
- **A checked item comes back** if more of it is needed.
- **Look** (approved in the plan): cream, deep green, tomato red, Figtree font, light and dark. This is now the shared look for new freeforgood-apps apps.

## Where things stand
Version 0.1.0. Stage 1 works. There's also a private preview page, which keeps its own old storage key.

## Next up
1. Add your own recipes, and typed-in prices per store with dates and totals. Totals must say how many items have no price.
2. Backups and restore, automatic copies, the reminder timing.
3. Install and offline: manifest, icons, `sw.js`, About screen.
4. Self-test page, `rebuild.py`, `how-to-update.md`, the tag workflow, full README, then the first release. The repo goes public only after the owner says yes.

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
