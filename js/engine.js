/**
 * engine.js
 * -----------------------------------------------------------------------
 * Recommendation engine for Rashi Ratna.
 *
 * Deliberately kept free of DOM access so the rules can be read, tested,
 * or reused on their own (see PROJECT_NOTES.md for the reasoning behind
 * each rule).
 * -----------------------------------------------------------------------
 */

function getRashiById(id) {
  return RASHIS.find((r) => r.id === id) || null;
}

function getNakshatraById(id) {
  return NAKSHATRAS.find((n) => n.id === id) || null;
}

/**
 * Classifies the relationship between two planets as seen from the
 * perspective of `planetA`.
 *
 * Returns one of: "same" | "friend" | "enemy" | "neutral" | "unknown"
 * "unknown" is returned whenever Rahu or Ketu is involved, since the
 * classical friend/enemy table only covers the 7 visible planets.
 */
function getPlanetRelationship(planetA, planetB) {
  if (planetA === planetB) return "same";

  // Rahu/Ketu (shadow planets) have no classical friend/enemy entry —
  // always treat them as "unknown" rather than silently falling through
  // to "neutral", since they call for a full chart review either way.
  if (planetB === "rahu" || planetB === "ketu") return "unknown";

  const relations = PLANET_RELATIONS[planetA];
  if (!relations) return "unknown";

  if (relations.friends.includes(planetB)) return "friend";
  if (relations.enemies.includes(planetB)) return "enemy";
  return "neutral";
}

/**
 * Re-orders a gemstone's benefit list so that benefits matching the
 * user's chosen focus area appear first. Pure string-matching, no
 * external data — see FOCUS_KEYWORDS in data.js.
 */
function prioritiseBenefits(benefits, focusId) {
  const keywords = FOCUS_KEYWORDS[focusId] || [];
  if (keywords.length === 0) return benefits;

  const matches = (text) =>
    keywords.some((kw) => text.toLowerCase().includes(kw));

  const prioritised = benefits.filter(matches);
  const rest = benefits.filter((b) => !matches(b));
  return [...prioritised, ...rest];
}

/**
 * Builds a full gemstone recommendation.
 *
 * Decision rule (see PROJECT_NOTES.md for the full write-up):
 *  1. The PRIMARY recommendation is the gemstone of the Rashi (moon sign)
 *     lord — the most widely used "Rashi Ratna" method.
 *  2. The Nakshatra lord is compared against the Rashi lord:
 *       - "same"    -> Nakshatra reinforces the primary stone.
 *       - "friend"  -> Nakshatra stone offered as a complementary option.
 *       - "enemy"   -> flagged as a conflict; recommend professional
 *                       consultation before combining the two stones.
 *       - "neutral" -> Nakshatra stone offered as an independent
 *                       alternative some astrologers may suggest.
 *       - "unknown" -> Rahu/Ketu involved; always recommend a full chart
 *                       review before acting on the secondary stone.
 *
 * Returns null if either id is invalid.
 */
function getRecommendation({ rashiId, nakshatraId, focusId }) {
  const rashi = getRashiById(rashiId);
  const nakshatra = getNakshatraById(nakshatraId);
  if (!rashi || !nakshatra) return null;

  const focus =
    FOCUS_AREAS.find((f) => f.id === focusId) ||
    FOCUS_AREAS.find((f) => f.id === "general");

  const primaryKey = rashi.lord;
  const secondaryKey = nakshatra.lord;
  const relationship = getPlanetRelationship(primaryKey, secondaryKey);

  const primary = {
    planetKey: primaryKey,
    planet: PLANETS[primaryKey],
    gem: GEMSTONES[primaryKey],
  };

  const secondary = {
    planetKey: secondaryKey,
    planet: PLANETS[secondaryKey],
    gem: GEMSTONES[secondaryKey],
  };

  return {
    rashi,
    nakshatra,
    focus,
    relationship,
    primary: {
      ...primary,
      gem: {
        ...primary.gem,
        benefits: prioritiseBenefits(primary.gem.benefits, focus.id),
      },
    },
    secondary,
  };
}
