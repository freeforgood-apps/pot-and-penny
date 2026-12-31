# Progress

## What this is
A free web app (project type 1) for picking recipes and getting one shopping list. Everything stays on the device.

- **Repo and web folder:** `pot-and-penny` · **Storage key:** `pot-and-penny-v1` · **Cache prefix:** `pot-and-penny-` · **Backup code prefix:** `POTPENNY1:`. Never rename these, or people lose their data. Also stored: `-copies` (daily copies), `-backup` (when the last backup was, changes since), `-damaged` (set-aside data) and `-install` (said no thanks to the install card), each after the storage key.
- The whole app is `index.html`, with the font built in. Run `python3 -I rebuild.py` after every edit (`how-to-update.md` has all the steps).
- `sw.js` keeps the app working offline. The version in its `CACHE` line always equals `APP_VERSION` (`rebuild.py` sets both, a test checks), and every new file the app needs goes in its `FILES`.
- `selftest.html` is built by `rebuild.py` from `index.html` and `selftest-parts.txt`. Never edit it by hand. Its practice storage key is `pot-and-penny-selftest-v1`.
- The PNG icons are drawn from `icon.svg`.
- Tests: `node --test logic.test.mjs`

## Decisions
- **Never fetch store prices.** Walmart's and Target's terms don't allow automated collecting, so the app only links to their search pages. Prices are typed in by the person and stay on their device. Paid lookup services scrape too, so they're out.
- **No store names in the page's hidden tags.** Both stores' terms rule out their names in meta tags (checked Dec 31, 2026), so a test looks for them. Their names stay only where people can see them, next to "not affiliated". Plain links to their search pages aren't ruled out in the parts of the terms that were read, but framing, scraping and commercial use are, so the app stays free with no ads or paid links.
- **The Web button is a plain Google search** (the owner wanted a general search next to the stores, and chose Google over a more private one), so any store can turn up. It only sends the item's name, and only when tapped, like the store buttons.
- **The list adds up in 48ths** (48 = 1 cup, 1 onion, 1 can), so quarters, thirds and teaspoons stay exact. Built-in recipes are still written in quarters. Saved data is version 2 because of this; version 1 converts by itself.
- **Your own recipes keep the lines as typed.** The app reads them fresh each time, so a better reader helps old recipes too. Lines it knows join the built-in item; the rest get their own line under Other.
- **Diet tags on your own recipes are ticked by hand,** since the app can't know what's in them.
- **A price is for one pack,** and the total counts whole packs (things priced by the pound, like meat and sweet potatoes, are the exception). `PACKS` holds the usual sizes, which are rough, and people can change them.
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
- **The self-test runs the real app, not a copy of its logic.** Its script comes after the app's own and taps the real buttons, so it can't drift from the app. Stand-ins cover the share sheet, downloads and clipboard, so it never changes the person's clipboard or saves a file.
- **The self-test's last step compares everything else on the device before and after,** and fails if anything changed.
- **`APP_VERSION` and `CACHE` use double quotes** because the toolkit's release check and the tag workflow look for them that way.
- **The self-test has no install tags,** so nobody adds it to their Home Screen by mistake, and it has a link back, since a Home Screen app has no back button.
- **The page's `scroll-padding-bottom` is a little taller than the bottom bar,** and a dialog's is taller than its button row, so neither hides the button a keyboard user is on. The self-test checks both; raise them if a bar gets taller.
- **The recipe database is built into the app** (the owner's choice), so it works offline and nothing is sent anywhere. `how-to-update.md` says how to add to it.
- **Every type starts closed** (the owner's choice), so the home page stays short. What's open isn't saved. A search opens every type with a match, and a closed type still says how many of its recipes are on the list.
- **The filters are tucked behind one button,** which names the ones that are on, so a saved filter never hides recipes without saying so.
- **When the app learns a new item,** prices and checkmarks saved on people's typed lines for it move to the shared item (`ADDED`, in `readState`). Without that, they'd lose sight of a price they typed.
- **Shellfish counts as not vegetarian,** and the recipe screen names it.
- **Look** (approved in the plan): cream, deep green, tomato red, Figtree font, light and dark. This is now the shared look for new freeforgood-apps apps.

## Where things stand
Version 1.2.0 (2026-12-31) adds a Web search button to every item on the list and takes the store names out of the hidden page tags. It passes the release check in headless Chrome. Version 1.1.0 (2026-12-31) came just before it: a shorter home page with a drop-down for each recipe type, search, and 50 built-in recipes (12 before). It passes the release check in headless Chrome. The 1.1.0 self-test passed on the live site in Safari 27.4 on a real iPhone (174 checks, 2026-12-31). Still untested on a real iPhone: 1.2.0, the share sheet, the Home Screen app and VoiceOver. The Walmart link still needs a real tap. Nobody has cooked the 38 new recipes from the app yet; they were checked on paper only. The private preview page still has 0.4.0.

## Next up
1. The 1.2.0 self-test on a real iPhone, on the live site.
2. Code scanning's first results need a look, if the owner hasn't already (Claude's connection can't read them).

**GitHub settings already on** (checked 2026-12-30): Pages from `main`, a ruleset on `main` that blocks deleting it and force pushes, secret scanning with push protection, private vulnerability reporting, code scanning (CodeQL default setup), dependency graph, Dependabot, vulnerability and malware alerts, security updates. Actions are limited to GitHub's own and this org's, must be pinned to a full commit, and get read-only access; GitHub's own Pages build works with that. **Enforce HTTPS** in Pages couldn't be checked from here.

**Done when,** for the first release: every line that code can test is in the self-test now, so the list is retired.
