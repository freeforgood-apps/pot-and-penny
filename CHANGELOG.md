# Changelog

## 1.2.0 (2026-12-31)
- New Web button on every shopping list item: a regular web search, for when you shop somewhere other than Walmart or Target. It opens Google with the item's name, and only when you tap it.
- The page's hidden description no longer names the stores, since their terms ask for that.
- Tested: 32 logic tests, in 7 time zones; the toolkit's release check (the self-test's 174 checks in headless Chrome at 3 sizes, the accessibility checker at 4 sizes in light and dark, the privacy lock, versions and security patterns); the accessibility checker on 4 more screens that take several taps. On the live site, the self-test's 174 checks passed in Safari 27.4 on a real iPhone.

## 1.1.0 (2026-12-31)
- A much shorter home page: each type of recipe has its own drop-down, and all of them start closed.
- 38 new recipes, for 50 in all: breakfasts, soups, pasta, rice, tacos and wraps, oven meals, and island plates like loco moco and shoyu chicken.
- Search by a recipe's name, type or any ingredient.
- The filters are tucked behind one button, which says which ones are on.
- Your own recipes have their own drop-down at the top. Things you type, like butter or shrimp, now join the same line as the built-in recipes, and any price you saved for them comes along.
- Tested: 31 logic tests, in 7 time zones; the toolkit's release check (the self-test's 174 checks in headless Chrome at 3 sizes, the accessibility checker at 4 sizes in light and dark, the privacy lock, versions and security patterns); the accessibility checker on 5 more screens that take several taps; 5 bugs planted on purpose were caught, one only after a missing check was added; saved data from 1.0.1 opened with nothing lost; every keyboard stop on the home page stays in view; no sideways scrolling at 320 px with wide text spacing. The recipes were checked against their ingredient lists and safe cooking temperatures, but nobody has cooked the new ones from the app yet. On the live site, the self-test's 174 checks passed in Safari 27.4 on a real iPhone.

## 1.0.1 (2026-12-31)
- Accessibility: on very narrow screens, a recipe's buttons get taller once it's on your list. The dialog now leaves a little more room for them when you move around with a keyboard.
- Tested: 27 logic tests, in 7 time zones; the toolkit's release check (the self-test's 136 checks in headless Chrome at 3 sizes, the accessibility checker at 4 sizes in light and dark, the privacy lock, versions and security patterns); the accessibility checker on 3 more screens that take several taps; the recipe dialog's button row measured at 320, 390 and 1280 px wide, before and after adding the recipe (85 px at its tallest, 92 px of room). On the live site, the self-test's 136 checks passed in Safari 27.4 on a real iPhone.

## 1.0.0 (2026-12-30)
- The first release. Pick from 12 cheap, easy recipes or add your own, get one shopping list with Walmart and Target links, and keep track of what things cost. No account, no ads, no tracking.
- Accessibility: when you move around with a keyboard, the bottom bar no longer covers the button you're on, and neither do the buttons at the bottom of a dialog.
- Tested: 27 logic tests, in 7 time zones; the self-test's 136 checks in headless Chrome at 3 sizes and in 7 time zones, and on WebKitGTK 2.52 (Safari's engine family, on Linux) at 2 sizes; both new checks caught a bug planted on purpose; updating from 0.5.0 with saved data, an old backup code, and opening with no connection; the toolkit's release check; accessibility checker clean on 9 screens and dialogs, at 4 sizes in light and dark; by keyboard, every stop on the 3 main screens and 4 dialogs stays in view at phone and desktop size; zoom, text spacing and border contrast; a full security check of the code, files and history. On the live site, the self-test's 136 checks passed in Safari 27.4 on a real iPhone. The Walmart link wasn't opened. Not tested as a Home Screen app on a real iPhone, or with VoiceOver.

## 0.5.0 (2026-12-30, not released)
- New self-test page: one button runs the whole app by itself and shows a Passed or Failed report you can copy or email. Open it from About. It uses its own practice storage, so your recipes, list, prices and backups aren't touched.
- The self-test works with no internet too, once the app has been opened online.
- For whoever works on the app: `rebuild.py` sets the version, refreshes the privacy lock and builds the self-test; `how-to-update.md` has the steps; new versions get tagged on GitHub automatically; and the README is complete.
- Tested: 27 logic tests, in 7 time zones; the self-test's 134 checks in headless Chrome at 3 sizes and in 7 time zones, and on WebKitGTK 2.52 (Safari's engine family, on Linux) at 2 sizes; 20 bugs planted on purpose were all caught, two only after the self-test was sharpened; 15 checks that it leaves real data alone, copies and emails its report, survives being closed halfway, works offline and works right after updating from 0.4.0; the toolkit's release check; accessibility checker clean on the self-test before and after a run, and on 8 screens and dialogs, at 4 sizes in light and dark. Not tested on a real iPhone.

## 0.4.0 (2026-12-30, not released)
- Works with no internet once you've opened it online. On a stuck connection it stops waiting after 4 seconds and opens the saved app.
- Add it to your Home Screen or install it: its own icon, full screen, and steps that fit your device. On iPhone, the steps include bringing your things over with a backup code.
- One small card suggests installing, only once you've saved something. No thanks hides it for good.
- New About screen, at the bottom of every screen: version, install steps, privacy, the official address, and where to write.
- Tested: 27 logic tests, in 4 time zones; 53 new checks in headless Chrome (offline, a stuck or broken connection, updating to a newer version, install steps, About); 8 bugs planted on purpose were all caught, one only after a missing check was added; accessibility checker clean on 6 screens and dialogs, at 4 sizes in light and dark; the preview build opened with no errors. The iPhone steps were checked with Chrome pretending to be an iPhone. Not tested on a real iPhone.

## 0.3.0 (2026-12-30, not released)
- New Backups screen: save a backup file or copy a backup code, and get everything back from either one. The top of the app shows when you last backed up.
- Automatic copies: the app keeps a copy from each of the last 3 days you opened it, and you can go back to one in two taps.
- Gentle backup reminders, with a Later button.
- If saved data can't be read, it's set aside instead of saved over, and the app asks what to do.
- Delete everything from this device, behind two taps.
- Tested: 24 logic tests, in 4 time zones; 58 click-through checks in headless Chrome, and 53 on the preview build; data saved by 0.2.0 opens unchanged; 9 bugs planted on purpose were all caught; accessibility checker clean on 8 screens and dialogs, at 4 sizes in light and dark. The real share sheet and iPhone storage are untested. Not tested on a real iPhone.

## 0.2.0 (2026-12-30, not released)
- Add your own recipes: type one ingredient per line, and the app joins them into the same shopping list. Edit, delete and undo. Half-typed recipes are kept.
- New Prices tab: type what one pack costs at Walmart and Target. The list shows each cost, a total per store, how many items have no price yet, and which store is cheaper on the items priced at both.
- Tested: 17 logic tests (5 bugs planted on purpose were all caught); 34 new and 18 earlier click-through checks in headless Chrome; accessibility checker clean on 7 screens and dialogs, at 4 sizes in light and dark. Not tested on a real iPhone.

## 0.1.0 (2026-12-30, not released)
- First build: 12 recipes, diet filters, one combined shopping list, Walmart and Target search links, your own extra items, and undo.
- Tested: 8 logic tests; 18 click-through checks in headless Chrome; accessibility checker clean on the recipe screen, a recipe, and the empty and full list, at 4 sizes in light and dark. The Target search link opened real results. The Walmart link is untested. Not tested on a real iPhone.
