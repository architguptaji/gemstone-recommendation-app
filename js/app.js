/**
 * app.js
 * -----------------------------------------------------------------------
 * UI controller for Rashi Ratna.
 *
 * Responsibilities:
 *  - Switch between the four "views" (home, form, result, library, history)
 *  - Populate form controls from data.js
 *  - Hand form input to engine.js and render the result
 *  - Persist and read saved readings from localStorage
 *
 * No astrology rules live here — see engine.js for that.
 * -----------------------------------------------------------------------
 */

const STORAGE_KEY = "rashiRatna.readings";

// Order matches the 9-point gem ring on the home page.
const RING_PLANET_ORDER = [
  "sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu",
];

let currentRecommendation = null;
let currentName = "";

// ---------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------

function $(selector, scope = document) {
  return scope.querySelector(selector);
}

function $$(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function gemSwatchStyle(gem) {
  return `--gem-color:${gem.color}; --gem-color-dark:${gem.colorDark};`;
}

function gemVisualHtml(gem, sizeClass = "") {
  return `
    <div class="gem ${sizeClass}" style="${gemSwatchStyle(gem)}">
      <span class="gem-facet"></span>
    </div>
  `;
}

/**
 * Briefly swaps a button's label (e.g. "Saved ✓") then restores it.
 * Shared by the "save reading" and "share link" actions.
 */
function flashButton(btn, tempText, duration = 1800) {
  const original = btn.textContent;
  btn.textContent = tempText;
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = original;
    btn.disabled = false;
  }, duration);
}

// ---------------------------------------------------------------------
// View switching
// ---------------------------------------------------------------------

function showView(viewName) {
  $$(".view").forEach((section) => {
    section.classList.toggle("active", section.id === `view-${viewName}`);
  });

  $$(".nav-link").forEach((btn) => {
    const isActive = btn.dataset.view === viewName;
    btn.classList.toggle("active", isActive);
    if (isActive) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  if (viewName === "history") {
    renderHistory();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function initNav() {
  $$("[data-view]").forEach((el) => {
    el.addEventListener("click", () => showView(el.dataset.view));
  });
}

// ---------------------------------------------------------------------
// Hero gem ring
// ---------------------------------------------------------------------

function initGemRing() {
  const ring = $("#gem-ring");
  if (!ring) return;

  const count = RING_PLANET_ORDER.length;
  const angleStep = 360 / count;

  RING_PLANET_ORDER.forEach((planetKey, index) => {
    const gem = GEMSTONES[planetKey];
    const angle = index * angleStep;

    const el = document.createElement("div");
    el.className = "ring-gem";
    el.style.setProperty("--angle", `${angle}deg`);
    el.style.setProperty("--gem-color", gem.color);
    el.style.setProperty("--gem-color-dark", gem.colorDark);
    el.title = `${gem.name} (${PLANETS[planetKey].name})`;
    el.innerHTML = `<span class="gem-facet"></span>`;

    ring.appendChild(el);
  });
}

// ---------------------------------------------------------------------
// Form
// ---------------------------------------------------------------------

function populateSelect(select, items, { valueKey = "id", labelFn }) {
  items.forEach((item) => {
    const option = document.createElement("option");
    option.value = item[valueKey];
    option.textContent = labelFn(item);
    select.appendChild(option);
  });
}

function initForm() {
  const rashiSelect = $("#input-rashi");
  const nakshatraSelect = $("#input-nakshatra");
  const focusSelect = $("#input-focus");
  const form = $("#gem-form");
  const errorEl = $("#form-error");

  populateSelect(rashiSelect, RASHIS, {
    labelFn: (r) => `${r.name} (${r.english})`,
  });

  populateSelect(nakshatraSelect, NAKSHATRAS, {
    labelFn: (n) => n.name,
  });

  // "general" is already in the markup as the default option.
  populateSelect(
    focusSelect,
    FOCUS_AREAS.filter((f) => f.id !== "general"),
    { labelFn: (f) => f.name }
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const rashiId = rashiSelect.value;
    const nakshatraId = nakshatraSelect.value;
    const focusId = focusSelect.value;
    const name = $("#input-name").value.trim();

    if (!rashiId || !nakshatraId) {
      errorEl.textContent = "Please select both your Rashi and Nakshatra to continue.";
      errorEl.hidden = false;
      return;
    }

    errorEl.hidden = true;

    const recommendation = getRecommendation({ rashiId, nakshatraId, focusId });
    if (!recommendation) {
      errorEl.textContent = "Something went wrong reading that combination — please try again.";
      errorEl.hidden = false;
      return;
    }

    currentRecommendation = recommendation;
    currentName = name;
    renderResult(recommendation, name);
    showView("result");
  });
}

// ---------------------------------------------------------------------
// Result view
// ---------------------------------------------------------------------

function getRelationshipNote(rec) {
  const { relationship, primary, secondary } = rec;

  switch (relationship) {
    case "same":
      return {
        tone: "positive",
        title: "Your Nakshatra reinforces this",
        text: `Your Nakshatra is also ruled by ${secondary.planet.name}, which strengthens the case for ${primary.gem.name} as your stone.`,
      };
    case "friend":
      return {
        tone: "positive",
        title: "A complementary option",
        text: `Your Nakshatra is ruled by ${secondary.planet.name}, traditionally a friend of ${primary.planet.name}. Some astrologers may also suggest ${secondary.gem.name} (${secondary.gem.sanskrit}) alongside your primary stone.`,
      };
    case "enemy":
      return {
        tone: "warning",
        title: "Worth a second opinion",
        text: `Your Rashi is ruled by ${primary.planet.name} and your Nakshatra by ${secondary.planet.name} — two planets traditionally considered adversarial. Before combining ${primary.gem.name} with ${secondary.gem.name}, it's worth checking with an astrologer who can review your full chart.`,
      };
    case "neutral":
      return {
        tone: "info",
        title: "An independent alternative",
        text: `Your Nakshatra is ruled by ${secondary.planet.name}. ${secondary.gem.name} (${secondary.gem.sanskrit}) is sometimes suggested as an independent alternative after a fuller chart review.`,
      };
    case "unknown":
    default:
      return {
        tone: "info",
        title: "A shadow planet is involved",
        text: `Your Nakshatra is ruled by ${secondary.planet.name}, a shadow planet without a simple friend/enemy classification. If you're considering ${secondary.gem.name} (${secondary.gem.sanskrit}) too, a full chart review is recommended.`,
      };
  }
}

/**
 * Builds a shareable URL that encodes enough information to reproduce
 * this exact result via initFromQueryParams(). No backend involved —
 * the recipient's browser recomputes the recommendation locally.
 */
function buildShareUrl(rec, name) {
  const params = new URLSearchParams();
  params.set("rashi", rec.rashi.id);
  params.set("nakshatra", rec.nakshatra.id);
  if (rec.focus.id !== "general") params.set("focus", rec.focus.id);
  if (name) params.set("name", name);

  const url = new URL(window.location.href);
  url.search = params.toString();
  return url.toString();
}

/**
 * Copies `text` to the clipboard. Falls back to displaying the link in a
 * read-only, pre-selected input (for browsers/contexts where the
 * Clipboard API is unavailable, e.g. non-HTTPS contexts).
 */
async function copyShareLink(url, container) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch {
      // fall through to manual fallback
    }
  }

  const fallback = $("#share-url-fallback", container);
  fallback.hidden = false;
  fallback.innerHTML = `
    <label for="share-url-input">Copy this link manually:</label>
    <input id="share-url-input" type="text" readonly value="${escapeHtml(url)}" />
  `;
  const input = $("#share-url-input", fallback);
  input.focus();
  input.select();
  return false;
}

function renderResult(rec, name) {
  const { rashi, nakshatra, primary, focus } = rec;
  const note = getRelationshipNote(rec);
  const greeting = name ? `${escapeHtml(name)}, here's` : "Here's";

  const benefitsHtml = primary.gem.benefits
    .map((b) => `<li>${escapeHtml(b)}</li>`)
    .join("");

  const html = `
    <p class="eyebrow">Your result</p>
    <h1 id="result-title">${greeting} your gemstone</h1>

    <div class="result-hero">
      ${gemVisualHtml(primary.gem, "gem-large")}
      <div>
        <p class="result-gem-name">${primary.gem.name}</p>
        <p class="result-gem-sanskrit">${primary.gem.sanskrit} · for ${primary.planet.glyph} ${primary.planet.name} (${primary.planet.sanskrit})</p>
        <p class="result-chart">Based on ${rashi.name} (${rashi.english}) &amp; ${nakshatra.name}${focus.id !== "general" ? ` · focus: ${focus.name}` : ""}</p>
      </div>
    </div>

    <div class="result-grid">
      <div class="card">
        <h2>Why this stone</h2>
        <ul class="benefit-list">${benefitsHtml}</ul>
      </div>

      <div class="card">
        <h2>How it's traditionally worn</h2>
        <dl class="detail-list">
          <div><dt>Metal</dt><dd>${escapeHtml(primary.gem.metal)}</dd></div>
          <div><dt>Finger</dt><dd>${escapeHtml(primary.gem.finger)}</dd></div>
          <div><dt>Day to start wearing</dt><dd>${escapeHtml(primary.gem.day)}</dd></div>
          <div><dt>Substitute stone</dt><dd>${escapeHtml(primary.gem.substitute)}</dd></div>
        </dl>
      </div>

      <div class="card note note-${note.tone}">
        <h2>${escapeHtml(note.title)}</h2>
        <p>${escapeHtml(note.text)}</p>
      </div>

      <div class="card note note-disclaimer">
        <h2>Please keep in mind</h2>
        <p>This is a simplified, rule-based suggestion intended for guidance and exploration. It isn't a substitute for a personalised reading from a qualified astrologer, and gemstones shouldn't replace medical or financial advice.</p>
      </div>
    </div>

    <div class="result-actions">
      <button class="btn btn-primary" id="save-reading">Save this reading</button>
      <button class="btn btn-ghost" id="share-reading">Copy share link</button>
      <button class="btn btn-ghost" data-view="form">Try different details</button>
      <button class="btn btn-ghost" data-view="home">Back to home</button>
    </div>
    <div class="share-url-fallback" id="share-url-fallback" hidden></div>
  `;

  const container = $("#result-content");
  container.innerHTML = html;

  // Re-bind data-view buttons that were just inserted into the DOM.
  $$("[data-view]", container).forEach((el) => {
    el.addEventListener("click", () => showView(el.dataset.view));
  });

  $("#save-reading", container).addEventListener("click", (event) => {
    saveReading(rec, name);
    flashButton(event.currentTarget, "Saved ✓");
  });

  $("#share-reading", container).addEventListener("click", async (event) => {
    const btn = event.currentTarget;
    const url = buildShareUrl(rec, name);
    const copied = await copyShareLink(url, container);
    if (copied) {
      flashButton(btn, "Link copied ✓");
    }
  });
}

// ---------------------------------------------------------------------
// Library view
// ---------------------------------------------------------------------

function initLibrary() {
  const grid = $("#library-grid");

  RING_PLANET_ORDER.forEach((planetKey) => {
    const planet = PLANETS[planetKey];
    const gem = GEMSTONES[planetKey];

    const benefitsHtml = gem.benefits
      .map((b) => `<li>${escapeHtml(b)}</li>`)
      .join("");

    const card = document.createElement("details");
    card.className = "library-card";
    card.innerHTML = `
      <summary>
        ${gemVisualHtml(gem, "gem-small")}
        <span class="library-card-title">
          <strong>${gem.name}</strong>
          <span class="library-card-sub">${gem.sanskrit} · ${planet.glyph} ${planet.name}</span>
        </span>
      </summary>
      <div class="library-card-body">
        <ul class="benefit-list">${benefitsHtml}</ul>
        <dl class="detail-list">
          <div><dt>Metal</dt><dd>${escapeHtml(gem.metal)}</dd></div>
          <div><dt>Finger</dt><dd>${escapeHtml(gem.finger)}</dd></div>
          <div><dt>Day</dt><dd>${escapeHtml(gem.day)}</dd></div>
          <div><dt>Substitute</dt><dd>${escapeHtml(gem.substitute)}</dd></div>
        </dl>
      </div>
    `;
    grid.appendChild(card);
  });
}

// ---------------------------------------------------------------------
// History (localStorage)
// ---------------------------------------------------------------------

function getReadings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Could not read saved readings:", err);
    return [];
  }
}

function setReadings(readings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(readings));
  } catch (err) {
    console.error("Could not save reading:", err);
  }
}

function saveReading(rec, name) {
  const readings = getReadings();
  readings.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    rashiId: rec.rashi.id,
    nakshatraId: rec.nakshatra.id,
    focusId: rec.focus.id,
    gemName: rec.primary.gem.name,
    savedAt: new Date().toISOString(),
  });
  setReadings(readings.slice(0, 20)); // keep the list manageable
}

function deleteReading(id) {
  setReadings(getReadings().filter((r) => r.id !== id));
  renderHistory();
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function renderHistory() {
  const list = $("#history-list");
  const clearBtn = $("#clear-history");
  const readings = getReadings();

  if (readings.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <p>No saved readings yet.</p>
        <p>Find your gemstone and tap <strong>"Save this reading"</strong> to keep it here — saved readings stay on this device only.</p>
        <button class="btn btn-primary" data-view="form">Find my gemstone</button>
      </div>
    `;
    clearBtn.hidden = true;
    $$("[data-view]", list).forEach((el) => {
      el.addEventListener("click", () => showView(el.dataset.view));
    });
    return;
  }

  clearBtn.hidden = false;

  list.innerHTML = readings
    .map((r) => {
      const rashi = getRashiById(r.rashiId);
      const nakshatra = getNakshatraById(r.nakshatraId);
      const planetKey = rashi ? rashi.lord : null;
      const gem = planetKey ? GEMSTONES[planetKey] : null;

      return `
        <div class="history-item">
          ${gem ? gemVisualHtml(gem, "gem-small") : ""}
          <div class="history-item-info">
            <p class="history-item-title">${escapeHtml(r.gemName)}${r.name ? ` for ${escapeHtml(r.name)}` : ""}</p>
            <p class="history-item-sub">${rashi ? rashi.name : "?"} · ${nakshatra ? nakshatra.name : "?"} · saved ${formatDate(r.savedAt)}</p>
          </div>
          <div class="history-item-actions">
            <button class="btn btn-ghost btn-small" data-action="view" data-id="${r.id}">View</button>
            <button class="btn btn-ghost btn-small" data-action="delete" data-id="${r.id}">Remove</button>
          </div>
        </div>
      `;
    })
    .join("");

  $$("[data-action='view']", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      const reading = getReadings().find((r) => r.id === btn.dataset.id);
      if (!reading) return;
      const rec = getRecommendation({
        rashiId: reading.rashiId,
        nakshatraId: reading.nakshatraId,
        focusId: reading.focusId,
      });
      if (!rec) return;
      currentRecommendation = rec;
      currentName = reading.name;
      renderResult(rec, reading.name);
      showView("result");
    });
  });

  $$("[data-action='delete']", list).forEach((btn) => {
    btn.addEventListener("click", () => deleteReading(btn.dataset.id));
  });
}

function initHistory() {
  $("#clear-history").addEventListener("click", () => {
    setReadings([]);
    renderHistory();
  });
}

// ---------------------------------------------------------------------
// Shared-link loading
// ---------------------------------------------------------------------

/**
 * If the page was opened via a "Copy share link" URL (?rashi=...&nakshatra=...),
 * recompute that recommendation and jump straight to the result view.
 * Must run after initForm() so the <select> elements are populated and
 * can be pre-filled to match the shared link.
 */
function initFromQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const rashiId = params.get("rashi");
  const nakshatraId = params.get("nakshatra");

  if (!rashiId || !nakshatraId) return;

  const focusId = params.get("focus") || "general";
  const name = params.get("name") || "";

  const rec = getRecommendation({ rashiId, nakshatraId, focusId });
  if (!rec) return;

  $("#input-rashi").value = rashiId;
  $("#input-nakshatra").value = nakshatraId;
  $("#input-focus").value = focusId;
  $("#input-name").value = name;

  currentRecommendation = rec;
  currentName = name;
  renderResult(rec, name);
  showView("result");
}

// ---------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initGemRing();
  initForm();
  initLibrary();
  initHistory();
  initFromQueryParams();
});
