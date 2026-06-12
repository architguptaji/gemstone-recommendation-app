

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const context = { console };
vm.createContext(context);

["../js/data.js", "../js/engine.js"].forEach((file) => {
  const code = fs.readFileSync(path.join(__dirname, file), "utf8");
  vm.runInContext(code, context, { filename: file });
});

vm.runInContext(
  "globalThis.RASHIS = RASHIS; globalThis.NAKSHATRAS = NAKSHATRAS; globalThis.GEMSTONES = GEMSTONES; globalThis.PLANETS = PLANETS;",
  context
);

const { getRecommendation, getPlanetRelationship, RASHIS, NAKSHATRAS, GEMSTONES } = context;

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ok   - ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`  FAIL - ${name}`);
    console.error(`         ${err.message}`);
    failed += 1;
  }
}


test("there are 12 rashis and 27 nakshatras", () => {
  assert.strictEqual(RASHIS.length, 12);
  assert.strictEqual(NAKSHATRAS.length, 27);
});

test("every rashi and nakshatra lord has a matching gemstone", () => {
  [...RASHIS, ...NAKSHATRAS].forEach((entry) => {
    assert.ok(GEMSTONES[entry.lord], `missing gemstone for lord "${entry.lord}" (${entry.id})`);
  });
});


test("returns null for an invalid rashi or nakshatra id", () => {
  assert.strictEqual(getRecommendation({ rashiId: "nope", nakshatraId: "ashwini", focusId: "general" }), null);
  assert.strictEqual(getRecommendation({ rashiId: "mesh", nakshatraId: "nope", focusId: "general" }), null);
});

test("primary gem matches the rashi lord's gemstone (Singh -> Sun -> Ruby)", () => {
  const rec = getRecommendation({ rashiId: "singh", nakshatraId: "krittika", focusId: "general" });
  assert.strictEqual(rec.primary.planetKey, "sun");
  assert.strictEqual(rec.primary.gem.name, "Ruby");
});

test("same rashi and nakshatra lord -> relationship 'same' (Singh + Krittika, both Sun)", () => {
  const rec = getRecommendation({ rashiId: "singh", nakshatraId: "krittika", focusId: "general" });
  assert.strictEqual(rec.relationship, "same");
});

test("Rahu/Ketu nakshatra lord -> relationship 'unknown' (Singh + Ashwini, Ketu)", () => {
  const rec = getRecommendation({ rashiId: "singh", nakshatraId: "ashwini", focusId: "general" });
  assert.strictEqual(rec.relationship, "unknown");
});

test("traditionally adversarial lords -> relationship 'enemy' (Singh/Sun + Bharani/Venus)", () => {
  const rec = getRecommendation({ rashiId: "singh", nakshatraId: "bharani", focusId: "general" });
  assert.strictEqual(rec.relationship, "enemy");
});

test("focus area reorders benefits without changing the recommended gem", () => {
  const general = getRecommendation({ rashiId: "kark", nakshatraId: "rohini", focusId: "general" });
  const health = getRecommendation({ rashiId: "kark", nakshatraId: "rohini", focusId: "health" });

  assert.strictEqual(general.primary.gem.name, health.primary.gem.name);
  assert.notDeepStrictEqual(general.primary.gem.benefits, health.primary.gem.benefits);

  const top = health.primary.gem.benefits[0].toLowerCase();
  assert.ok(
    top.includes("sleep") || top.includes("anxiety") || top.includes("vitality") || top.includes("stamina"),
    `expected a health-related benefit first, got: "${health.primary.gem.benefits[0]}"`
  );
});

test("getPlanetRelationship('sun','sun') === 'same'", () => {
  assert.strictEqual(getPlanetRelationship("sun", "sun"), "same");
});

test("every rashi x nakshatra combination produces a complete recommendation", () => {
  const validRelationships = ["same", "friend", "enemy", "neutral", "unknown"];

  RASHIS.forEach((r) => {
    NAKSHATRAS.forEach((n) => {
      const rec = getRecommendation({ rashiId: r.id, nakshatraId: n.id, focusId: "general" });
      assert.ok(rec, `null result for ${r.id} / ${n.id}`);
      assert.ok(rec.primary.gem, `missing primary gem for ${r.id} / ${n.id}`);
      assert.ok(rec.secondary.gem, `missing secondary gem for ${r.id} / ${n.id}`);
      assert.ok(
        validRelationships.includes(rec.relationship),
        `unexpected relationship "${rec.relationship}" for ${r.id} / ${n.id}`
      );
    });
  });
});


console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
