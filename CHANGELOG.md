# Changelog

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
