/**
 * data.js
 * -----------------------------------------------------------------------
 * Static reference data for the Rashi Ratna app.
 *
 * Source: traditional Vedic astrology (Jyotish) correspondences between
 * the navagraha (nine planets), the 12 rashis (zodiac/moon signs), the
 * 27 nakshatras (lunar mansions), and the navratna (nine gemstones).
 *
 * This file holds DATA ONLY — no DOM access, no business logic.
 * Recommendation rules live in engine.js, UI rendering lives in app.js.
 * -----------------------------------------------------------------------
 */

// The nine "planets" (navagraha) used in Vedic astrology, with their
// Sanskrit names and traditional astrological glyphs.
const PLANETS = {
  sun:     { name: "Sun",     sanskrit: "Surya",   glyph: "☉" },
  moon:    { name: "Moon",    sanskrit: "Chandra", glyph: "☽" },
  mars:    { name: "Mars",    sanskrit: "Mangal",  glyph: "♂" },
  mercury: { name: "Mercury", sanskrit: "Budh",    glyph: "☿" },
  jupiter: { name: "Jupiter", sanskrit: "Guru",    glyph: "♃" },
  venus:   { name: "Venus",   sanskrit: "Shukra",  glyph: "♀" },
  saturn:  { name: "Saturn",  sanskrit: "Shani",   glyph: "♄" },
  rahu:    { name: "Rahu",    sanskrit: "Rahu",    glyph: "☊" },
  ketu:    { name: "Ketu",    sanskrit: "Ketu",    glyph: "☋" },
};

// The navratna — one gemstone associated with each planet.
// Colours are used directly to drive the CSS gem visuals.
const GEMSTONES = {
  sun: {
    name: "Ruby", sanskrit: "Manik",
    color: "#C4193D", colorDark: "#6E0E22",
    metal: "Gold or copper", finger: "Ring finger, right hand",
    day: "Sunday morning",
    substitute: "Red Garnet or Red Spinel",
    benefits: [
      "Confidence and a stronger sense of leadership",
      "Vitality and general life-force",
      "Recognition in career or public life",
    ],
  },
  moon: {
    name: "Pearl", sanskrit: "Moti",
    color: "#F4F1EA", colorDark: "#A89F90",
    metal: "Silver", finger: "Little finger",
    day: "Monday evening",
    substitute: "Moonstone",
    benefits: [
      "Emotional balance and a calmer mind",
      "Better sleep and reduced anxiety",
      "Improved intuition",
    ],
  },
  mars: {
    name: "Red Coral", sanskrit: "Moonga",
    color: "#E2543A", colorDark: "#7E2113",
    metal: "Gold or copper", finger: "Ring finger, right hand",
    day: "Tuesday morning",
    substitute: "Carnelian",
    benefits: [
      "Courage and drive to take action",
      "Physical stamina and resilience",
      "Helps in overcoming rivals or obstacles",
    ],
  },
  mercury: {
    name: "Emerald", sanskrit: "Panna",
    color: "#2E8B57", colorDark: "#13412A",
    metal: "Gold or silver", finger: "Little finger",
    day: "Wednesday morning",
    substitute: "Peridot or Green Onyx",
    benefits: [
      "Sharper intellect, memory and focus",
      "Clearer communication",
      "Support for business and trade",
    ],
  },
  jupiter: {
    name: "Yellow Sapphire", sanskrit: "Pukhraj",
    color: "#F4C430", colorDark: "#7A5E10",
    metal: "Gold", finger: "Index finger",
    day: "Thursday morning",
    substitute: "Citrine",
    benefits: [
      "Sound judgement and wisdom",
      "Prosperity and steady growth",
      "Support in marriage, mentorship and higher education",
    ],
  },
  venus: {
    name: "Diamond", sanskrit: "Heera",
    color: "#DCEEF5", colorDark: "#5D7C87",
    metal: "Silver or platinum", finger: "Middle or ring finger",
    day: "Friday morning",
    substitute: "White Sapphire or White Zircon",
    benefits: [
      "Harmony in relationships",
      "Creativity and aesthetic sense",
      "Comfort, luxury and refinement",
    ],
  },
  saturn: {
    name: "Blue Sapphire", sanskrit: "Neelam",
    color: "#2A5DAE", colorDark: "#10254A",
    metal: "Silver or iron", finger: "Middle finger",
    day: "Saturday evening",
    substitute: "Amethyst",
    benefits: [
      "Discipline and sustained focus",
      "Removes long-standing obstacles",
      "Career stability built over time",
    ],
  },
  rahu: {
    name: "Hessonite", sanskrit: "Gomed",
    color: "#C97D3F", colorDark: "#5E3A18",
    metal: "Silver", finger: "Middle finger",
    day: "Saturday evening",
    substitute: "Spessartite Garnet",
    benefits: [
      "Clears confusion and indecision",
      "Sudden, unexpected gains",
      "A sense of protection from negative influences",
    ],
  },
  ketu: {
    name: "Cat's Eye", sanskrit: "Lehsunia",
    color: "#92A35A", colorDark: "#414A28",
    metal: "Silver", finger: "Middle or ring finger",
    day: "Tuesday evening",
    substitute: "Tiger's Eye",
    benefits: [
      "Sharper intuition and insight",
      "A sense of protection from hidden troubles",
      "Support for meditation and spiritual practice",
    ],
  },
};

// Friend / enemy relationships between the 7 classical planets.
// Rahu and Ketu (shadow planets) are intentionally left out — they don't
// have traditional friend/enemy assignments, and are handled as a
// separate "consult an astrologer" case in engine.js.
const PLANET_RELATIONS = {
  sun:     { friends: ["moon", "mars", "jupiter"], enemies: ["venus", "saturn"] },
  moon:    { friends: ["sun", "mercury"],          enemies: [] },
  mars:    { friends: ["sun", "moon", "jupiter"],  enemies: ["mercury"] },
  mercury: { friends: ["sun", "venus"],            enemies: ["moon", "mars"] },
  jupiter: { friends: ["sun", "moon", "mars"],     enemies: ["mercury", "venus"] },
  venus:   { friends: ["mercury", "saturn"],       enemies: ["sun", "moon"] },
  saturn:  { friends: ["mercury", "venus"],        enemies: ["sun", "moon", "mars"] },
};

// The 12 rashis (moon signs) and their ruling planet.
const RASHIS = [
  { id: "mesh",      name: "Mesh",      english: "Aries",       lord: "mars" },
  { id: "vrishabh",  name: "Vrishabh",  english: "Taurus",      lord: "venus" },
  { id: "mithun",    name: "Mithun",    english: "Gemini",      lord: "mercury" },
  { id: "kark",      name: "Kark",      english: "Cancer",      lord: "moon" },
  { id: "singh",     name: "Singh",     english: "Leo",         lord: "sun" },
  { id: "kanya",     name: "Kanya",     english: "Virgo",       lord: "mercury" },
  { id: "tula",      name: "Tula",      english: "Libra",       lord: "venus" },
  { id: "vrishchik", name: "Vrishchik", english: "Scorpio",     lord: "mars" },
  { id: "dhanu",     name: "Dhanu",     english: "Sagittarius", lord: "jupiter" },
  { id: "makar",     name: "Makar",     english: "Capricorn",   lord: "saturn" },
  { id: "kumbh",     name: "Kumbh",     english: "Aquarius",    lord: "saturn" },
  { id: "meen",      name: "Meen",      english: "Pisces",      lord: "jupiter" },
];

// The 27 nakshatras (lunar mansions) and their ruling planet.
// The lordship cycle (Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn,
// Mercury) repeats three times across the 27 nakshatras.
const NAKSHATRAS = [
  { id: "ashwini",           name: "Ashwini",           lord: "ketu" },
  { id: "bharani",           name: "Bharani",           lord: "venus" },
  { id: "krittika",          name: "Krittika",          lord: "sun" },
  { id: "rohini",            name: "Rohini",            lord: "moon" },
  { id: "mrigashira",        name: "Mrigashira",        lord: "mars" },
  { id: "ardra",             name: "Ardra",             lord: "rahu" },
  { id: "punarvasu",         name: "Punarvasu",         lord: "jupiter" },
  { id: "pushya",            name: "Pushya",            lord: "saturn" },
  { id: "ashlesha",          name: "Ashlesha",          lord: "mercury" },
  { id: "magha",             name: "Magha",             lord: "ketu" },
  { id: "purva-phalguni",    name: "Purva Phalguni",    lord: "venus" },
  { id: "uttara-phalguni",   name: "Uttara Phalguni",   lord: "sun" },
  { id: "hasta",             name: "Hasta",             lord: "moon" },
  { id: "chitra",            name: "Chitra",            lord: "mars" },
  { id: "swati",             name: "Swati",             lord: "rahu" },
  { id: "vishakha",          name: "Vishakha",          lord: "jupiter" },
  { id: "anuradha",          name: "Anuradha",          lord: "saturn" },
  { id: "jyeshtha",          name: "Jyeshtha",          lord: "mercury" },
  { id: "mula",              name: "Mula",              lord: "ketu" },
  { id: "purva-ashadha",     name: "Purva Ashadha",     lord: "venus" },
  { id: "uttara-ashadha",    name: "Uttara Ashadha",    lord: "sun" },
  { id: "shravana",          name: "Shravana",          lord: "moon" },
  { id: "dhanishta",         name: "Dhanishta",         lord: "mars" },
  { id: "shatabhisha",       name: "Shatabhisha",       lord: "rahu" },
  { id: "purva-bhadrapada",  name: "Purva Bhadrapada",  lord: "jupiter" },
  { id: "uttara-bhadrapada", name: "Uttara Bhadrapada", lord: "saturn" },
  { id: "revati",            name: "Revati",            lord: "mercury" },
];

// Optional "focus area" — purely for personalising which benefit is
// highlighted first in the result. Does not change the recommended gem.
const FOCUS_AREAS = [
  { id: "general",       name: "General well-being" },
  { id: "career",        name: "Career & ambition" },
  { id: "health",        name: "Health & energy" },
  { id: "relationships", name: "Relationships" },
  { id: "finance",       name: "Money & finance" },
  { id: "confidence",    name: "Confidence & mindset" },
];

// Keyword map used to bring the most relevant benefit to the top of the
// list when a focus area is selected. Kept tiny and explicit on purpose.
const FOCUS_KEYWORDS = {
  career:        ["career", "leadership", "business", "growth", "recognition"],
  health:        ["stamina", "sleep", "anxiety", "vitality", "energy"],
  relationships: ["relationship", "harmony", "marriage", "communication"],
  finance:       ["gain", "prosperity", "trade", "growth"],
  confidence:    ["confidence", "courage", "focus", "judgement"],
  general:       [],
};
