# Car Profit: design (approved 2026-12-26)

**Why:** help one man who buys crashed cars on IAAI avoid overpaying, and see his real profit.
He knows the business, not tech: big buttons, big text, few words. Iraqi Arabic first, English button.

**Approach picked:** a plain web app (HTML, CSS, JS modules, no build step) with IndexedDB, on GitHub Pages.
Rejected: App Store app (costs money, needs approval), online database (needs a login).

**Rules**
- Never guess or change his sale price. Never invent phone numbers. Never scrape IAAI or eBay, only open links.
- Safe bid = lowest sale - all costs - profit wanted. Highest bid = highest sale - all costs - profit wanted.
  All costs = repair + auction fees + transport + selling fees. Zero or less shows "Don't buy".
- An empty cost counts as 0, with a "not filled in" note.
- "I won it" pre-fills his auction fee and transport guesses; he can correct them before saving.
- Total spent = price paid + all costs. Profit = sale price - selling fees - total spent.
- Money: profit by the year of the sale date; lost cars do not count.
- US dollars, eBay.com, digits 0-9 (Arabic digits accepted when typing).
- Ask "Are you sure?" before every delete. Changes save as he types.
- Photos are shrunk and stored as JPEG data URLs, so a backup is one JSON file.

**Steps:** 1 tabs, languages, saving, cars. 2 his price, won/lost. 3 parts. 4 costs and sale.
5 contacts and money. 6 backup, restore, weekly reminder, offline. 7 put it online, home screen.

**Added after research (2026-12-26):** "Find cars" (opens IAAI with rental or clear title already chosen, plus his own
search words), paste or share a link, auction day, days owned, repair guess next to real spending, "don't sell below"
(total spent + selling fees), a note when he pays more than his highest bid, older years in Money, search by name.
IAAI only accepts one filter in a link; the full set has to be saved on IAAI with his login.

**Files:** `js/money.js` and `js/steps.js` hold all the math and rules. `js/i18n.js` holds every word in both languages.
Run `python3 tools/serve.py` to see the app and `python3 tools/version.py` before every upload.

**Tests:** while the app is served, open `tests/` (math) and `tests/app.html` (a full walk-through).
Adding `?test` to the address uses a separate practice database.
