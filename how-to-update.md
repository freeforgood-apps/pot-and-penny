# How to update Pot & Penny

Read `PROGRESS.md` first. Its Decisions say why things are the way they are.

## Set up (once per session)

```
git clone -q --depth 1 https://github.com/freeforgood-apps/toolkit /tmp/toolkit
(cd /tmp/toolkit && npm ci --ignore-scripts --silent)
```

## Where to edit

| To change | Edit | Never edit |
|---|---|---|
| The app | `index.html` | |
| What the self-test checks | `selftest-parts.txt` (not `.html`, so it's never treated as a web page) | `selftest.html` (built by `rebuild.py`) |
| Offline use | `sw.js` | the version in its `CACHE` line (set by `rebuild.py`) |
| The recipes | `RECIPES` in `index.html` (see Adding a recipe below) | a recipe's `id` once it's live |
| The math and reading of typed text | `index.html`, then its tests in `logic.test.mjs` | |

## Adding a recipe

`RECIPES` in `index.html` is the recipe database. Copy a recipe close to yours and change:
- `id`: new and never used before. Saved lists and backups point to it, so it never changes later.
- `type`: one of `TYPES`. A new type needs a line there too.
- `need`: amounts in quarters (4 = 1 cup, 1 can or 1 tsp), using names from `ITEMS`. A new item goes in `ITEMS` and `ADDED`, in `PACKS` if one pack isn't one unit, and in `PROTEIN` if it has much.
- `steps`: in our own words, naming every ingredient, with the safe temperature for meat, chicken and fish.

Then add it to the hand-made diet lists and the counts in `logic.test.mjs` and `selftest-parts.txt`, and to the count in the README and the page's `claude:search` line.

## After any edit

1. `python3 -I rebuild.py` refreshes the privacy lock and builds `selftest.html`. Without it, the app's script won't start.
2. `node --test logic.test.mjs`
3. Run the self-test at three sizes (the release check below does it), and add a check for anything new. Plant a bug to see the new check catch it.

## Every version

1. Finish and check the change (steps above).
2. `python3 -I rebuild.py X.Y.Z` sets the version everywhere. The number only goes up.
3. Add the version to the top of `CHANGELOG.md`, in plain words, ending with a "Tested:" line that says exactly what ran.
4. Run the release check. Every line has to pass, and every REVIEW lead gets a look:

   ```
   bash /tmp/toolkit/release-check.sh . selftest.html --click '#openBk' --click '#openAbout' --click '#addOwn' --click '#flt' --click '#ty-island'
   ```

   Leads that are always there and fine: `sw.js` loading the app's own files and clearing its own old caches, copying to the clipboard on a tap, the self-test's one blocked request (it proves the privacy lock works), and `logic.test.mjs` reading the app's functions.
5. Check the screens that need more than one tap. Start the app with `python3 -I -m http.server 8770 --bind 127.0.0.1`, then run:

   ```
   PICK='#p-bean-tacos:not(.on), #t-recipes'
   A11Y="node /tmp/toolkit/a11y-check.mjs"
   $A11Y --click '#ty-wraps' --click '#s-bean-tacos' http://127.0.0.1:8770/index.html
   $A11Y --click '#ty-wraps' --click "$PICK" --click '#t-list' http://127.0.0.1:8770/index.html
   $A11Y --click '#ty-wraps' --click "$PICK" --click '#t-prices' http://127.0.0.1:8770/index.html
   $A11Y --click '#ty-wraps' --click "$PICK" --click '#t-prices' --click '[id^=ps-]' http://127.0.0.1:8770/index.html
   ```

   The checker keeps its storage between passes, so a plain `#p-bean-tacos` would take the recipe off again every second time and check an empty list.
6. Run the logic tests in 7 time zones:

   ```
   for z in America/Los_Angeles America/New_York Europe/London Asia/Kolkata Australia/Lord_Howe Pacific/Kiritimati America/Santiago; do TZ=$z node --test logic.test.mjs | grep '^# fail'; done
   ```
7. Do the accessibility and security checks by hand for what changed, and update "Last checked" in `SECURITY.md`.
8. Update `PROGRESS.md` (where things stand, what's next) and `README.md` (new features, a new row in **Tested on**).
9. `python3 -I rebuild.py --check`, commit, and push through the toolkit's `push-check.sh`.
10. The **Tag new versions** Action adds `vX.Y.Z`. Check that its run passed and the tag is on GitHub.
11. Compare the files on GitHub with the ones you tested.
12. Once the site is live: run the self-test on a real iPhone, on the live site, and add the result to `CHANGELOG.md`, `PROGRESS.md` and the README. It's the only iPhone check needed.

## What must not break

- **Names that never change:** the folder `pot-and-penny`, the storage key `pot-and-penny-v1`, the cache prefix `pot-and-penny-`, the backup code start `POTPENNY1:`, and the manifest `id`. Changing one loses people's data or their installed app.
- **Every old save and backup still opens.** A new data version needs a step in `MIGRATE`, a higher `DATA_V`, and a test with the old data.
- **The privacy promise:** nothing is sent anywhere. The privacy lock stays at `default-src 'none'` with `connect-src 'none'`.
- **The self-test only uses its practice storage** (`pot-and-penny-selftest-v1`). Its last step fails if anything else on the device changed.
- **Other apps share this web address.** Only touch storage and caches that start with this app's own names.
- **`rebuild.py` and the shared tools look for these lines,** so keep how they're written: `const APP_VERSION = "X.Y.Z";` and `const KEY = 'pot-and-penny-v1';` in `index.html`, `const CACHE = "pot-and-penny-X.Y.Z";` in `sw.js`, and the `install` comments in the page's head.
- **A new file the app needs** goes in `FILES` in `sw.js` and in the self-test's "Works offline" step.
