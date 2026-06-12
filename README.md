# Rashi Ratna — Gemstone Recommendation App

A lightweight, single-page web app that suggests a traditional Vedic
gemstone (navratna) based on a person's **Rashi** (moon sign) and
**Nakshatra** (lunar mansion).

Built as a focused, rule-based recommendation tool rather than a
production astrology platform — see `PROJECT_NOTES.md` for the
reasoning behind that scope.

## Live demo

> Add your GitHub Pages link here after deploying (Settings → Pages →
> deploy from `main` branch, root folder).

## Features

- **Gemstone recommendation** based on your Rashi's ruling planet
- **Compatibility check** between your Rashi and Nakshatra rulers
  (friend / enemy / neutral / shadow-planet), with guidance on when to
  consult an astrologer
- **Shareable results** — copy a link that reproduces your exact result
  (no backend; the recipient's browser recomputes it from the URL)
- **Focus-area personalisation** — reorders the listed benefits based
  on what you're currently focused on (career, health, relationships,
  finance, confidence)
- **Practical "how to wear" details** — metal, finger, day, and a
  substitute stone for each gem
- **Navaratna library** — browsable reference of all nine gemstones
- **Saved readings** — stored locally in your browser (no account or
  backend needed)
- Fully responsive, accessible (keyboard-navigable, respects reduced
  motion), and works offline once loaded

## Tech stack

- Plain **HTML, CSS, and JavaScript** — no build step, no dependencies
- Data persistence via **localStorage**
- Fonts loaded from Google Fonts (Cormorant Garamond, Outfit, JetBrains Mono)

## Project structure

```
.
├── index.html        # Markup for all views
├── css/
│   └── styles.css    # Design system + layout
├── js/
│   ├── data.js       # Static reference data (rashis, nakshatras, gemstones)
│   ├── engine.js      # Recommendation logic (pure functions, no DOM)
│   └── app.js         # UI controller (view switching, rendering, storage)
├── tests/
│   └── engine.test.js # Dependency-free tests for engine.js
├── package.json       # `npm test` entry point only — no dependencies
├── .gitignore
├── README.md
├── PROJECT_NOTES.md
└── AI_USAGE.md
```

## Running locally

No build tools required. Either:

- Open `index.html` directly in a browser, **or**
- Serve the folder with any static server, e.g.:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Running tests

The recommendation logic in `js/engine.js` has a small, dependency-free
test suite:

```bash
npm test
# or: node tests/engine.test.js
```

This loads `data.js` and `engine.js` (the same files used by the browser)
into a sandboxed Node context and checks the recommendation rules across
every Rashi/Nakshatra combination.

## Deploying to GitHub Pages

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under "Build and deployment", choose **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder, then save.
5. Your app will be live at `https://<username>.github.io/<repo-name>/`.

## Disclaimer

This app provides simplified, rule-based suggestions based on
traditional Vedic correspondences. It is intended for guidance and
exploration only, and is not a substitute for a personalised
consultation with a qualified astrologer.
