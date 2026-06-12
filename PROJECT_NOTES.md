# Project Notes

## Tech stack

- **HTML / CSS / vanilla JavaScript**, no framework or build step.

This was a deliberate choice for a 48-hour assignment: it removes setup
time (no `npm install`, no bundler config), runs identically on
`file://`, a static server, or GitHub Pages, and keeps the entire
codebase readable in one sitting — which matters more than framework
familiarity for a project of this size.

## Architecture

**No backend.** This app is a static site (HTML/CSS/JS) with
`localStorage` for the one piece of state that needs to persist —
saved readings. A backend would normally earn its place if there were
multi-user data, authentication, or server-side logic that must stay
private. None of that applies here: the recommendation is a
deterministic lookup over static data (same inputs always produce the
same output), and "saved readings" are personal to one device. Adding
a server, database, and hosting for this would increase deployment risk
without adding functionality — so it was deliberately left out.

The JavaScript is split into three files with a clear separation of
concerns:

- **`data.js`** — static reference data only (rashis, nakshatras,
  planets, gemstones, planetary relationships). No functions, no DOM.
- **`engine.js`** — the recommendation rules, as pure functions that
  take plain ids and return plain objects. This file has no DOM access
  at all, so the logic could be unit-tested or reused (e.g. in a future
  API) without touching the UI.
- **`app.js`** — the UI layer: view switching, form handling,
  rendering result/library/history, and localStorage persistence.

This separation was the main "engineering decision" for this project —
it keeps the astrology rules in one place, makes them easy to audit and
correct, and means the UI could be rebuilt (e.g. as a React app) without
rewriting the domain logic.

## Recommendation rule

1. The **primary gemstone** is taken from the Rashi (moon sign) lord —
   the most widely used "Rashi Ratna" method.
2. The **Nakshatra lord** is compared against the Rashi lord using a
   friend/enemy table for the seven classical planets:
   - **Same planet** → the Nakshatra reinforces the primary stone.
   - **Friend** → the Nakshatra's stone is offered as a complementary
     option.
   - **Enemy** → flagged as worth a second opinion before combining the
     two stones.
   - **Neutral** → the Nakshatra's stone is offered as an independent
     alternative.
   - **Rahu/Ketu** (shadow planets, no friend/enemy data) → always
     flagged as "consult an astrologer for a full chart review".
3. An optional **focus area** (career, health, relationships, finance,
   confidence) re-orders — but never changes — the listed benefits, so
   the most relevant ones appear first.

## Sharing without a backend

The "Copy share link" button encodes the chosen Rashi, Nakshatra, focus
area, and (optional) name as URL query parameters. Opening that link
re-runs `getRecommendation()` in the recipient's browser and jumps
straight to the result — no server-side storage or short-link service
required, while still letting people share a specific result.

## Testing

`engine.js` has no DOM dependency, so `tests/engine.test.js` loads
`data.js` and `engine.js` into a sandboxed Node context (via the
built-in `vm` module) and runs a small assertion-based suite — covering
reference-data sanity checks, each relationship type (same / friend /
enemy / neutral / unknown), focus-based reordering, and a full sweep of
all 12 × 27 Rashi/Nakshatra combinations. Run with `npm test`.

## Assumptions

- Users already know their **Rashi and Nakshatra** (from an existing
  birth chart / kundli). Calculating these from date, time, and place of
  birth requires ephemeris/astronomical data and was out of scope for
  this timeframe — the form includes a short note pointing users to
  their kundli.
- The recommendation is intentionally **simplified** — real gemstone
  prescriptions normally require a full chart review (dasha periods,
  house placements, etc.). This is reflected in the in-app disclaimer.
- "Saved readings" are stored per-device via `localStorage` — no
  accounts, no backend, no personal data leaves the browser.

## Future improvements

- Compute Rashi/Nakshatra automatically from date, time, and place of
  birth using an ephemeris library.
- Expand the compatibility logic to consider house placements and
  current planetary periods (dasha), not just rashi/nakshatra lords.
- Add multi-language support (Hindi/Punjabi) for the UI text.
- Allow exporting saved readings, or syncing them via an optional
  account/backend.
- Extend the share-link to also restore a saved-readings list across
  devices once an optional backend exists.
