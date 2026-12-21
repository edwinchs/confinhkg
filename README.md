# confinhkg — Hong Kong Visitor & Logistics Guide (HKUST IAS)

Static Firebase Hosting site for **https://confinhkg.web.app/** (Firebase project `confinhkg`), designed for international academic visitors attending conferences at the **HKUST Jockey Club Institute for Advanced Study (IAS)**.

## Structure
- `public/index.html` — Landing page ("First 24 Hours", 4 key essentials, top 4 tools QR codes, topic grid)
- `public/before-you-fly.html` — Concise visa summary, 10 essential HK apps & HKUST Path Advisor web map with verified links & inline SVG QR codes, eduroam, Type G plug & packing
- `public/arrive.html` — HKG airport routes to HKUST IAS (Red Taxi, Airport Express + MTR, Bus A29), arrivals hall checklist, printable bilingual taxi cards (incl. IAS Lo Ka Chung Building)
- `public/currency.html` — Dedicated HKD guide explaining the fixed HK$7.75–7.85/USD Linked Exchange Rate band, 3 note-issuing banks, ATM tips & cost table
- `public/get-around.html` — Octopus comparison (iPhone/Huawei vs. Android), full HKUST bus/minibus table (11M, 11, 91, 91M, 12, 101M, 11S), Red vs. Green taxi boundary warning
- `archive/stay.html` & `archive/atlas-tst-reference.md` — Archived hotel/district commute comparison page and TST/hotel-oriented arrival snippets (removed from live navigation & `public/`, preserved for potential future reuse)
- `public/around-venue.html` — HKUST IAS campus essentials (Path Advisor map link, IAS access policy, LG7 Fusion, 7-Eleven, ATMs, 24h security)
- `public/eat.html` — Campus, Hang Hau, Sai Kung & city dining + printable bilingual Vegetarian/Halal/Allergy cards
- `public/attractions.html` — Sai Kung Geopark, Victoria Harbour, Hong Kong Island & museum closure tips
- `public/online.html` — Open Hong Kong internet, eSIM/SIM & eduroam setup
- `public/practical.html` — 999, Tseung Kwan O Hospital, HKUST 24h Security, Typhoon Signal 8 SOP, HKD & local rules
- `public/conference.html` — Scientific program & Indico handoff for IAS Program on Fundamental Physics (FP 2027), Jan 18–22, 2027
- `public/feedback.html` & `public/js/feedback.js` — Native visitor feedback questionnaire submitting to Firebase Firestore (with direct email fallback)
- `public/css/site.css` & `public/js/nav.js` — Responsive editorial styling, accessibility focus rings, one-tap copy & clean print mode
- `firestore.rules` — Write-only Firestore security rules for the `feedback` collection

## Automatic Deployment
Pushes to `main` automatically deploy to https://confinhkg.web.app/ via `.github/workflows/firebase-hosting-merge.yml` using the `FIREBASE_SERVICE_ACCOUNT_CONFINHKG` repository secret.
