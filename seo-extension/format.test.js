const test = require("node:test");
const assert = require("node:assert/strict");
const { fmt } = require("./format.js");

test("compact shortens thousands and millions", () => {
  assert.equal(fmt.compact(486), "486");
  assert.equal(fmt.compact(1240), "1.2K");
  assert.equal(fmt.compact(2000), "2K");
  assert.equal(fmt.compact(1250000), "1.3M");
  assert.equal(fmt.compact(999960), "1M");
  assert.equal(fmt.compact(0), "0");
});
test("compact, full and rank show a dash for missing values", () => {
  [null, undefined, NaN, ""].forEach((v) => {
    assert.equal(fmt.compact(v), "–");
    assert.equal(fmt.full(v), "–");
    assert.equal(fmt.rank(v), "–");
  });
});
test("full adds thousands separators", () => assert.equal(fmt.full(1240), "1,240"));
test("rank adds a hash", () => assert.equal(fmt.rank(8412), "#8,412"));
test("age counts whole years, then months", () => {
  const now = Date.parse("2026-12-15T00:00:00Z");
  assert.equal(fmt.age("2015-06-01T00:00:00Z", now), "11 yrs");
  assert.equal(fmt.age("2025-12-01T00:00:00Z", now), "1 yr");
  assert.equal(fmt.age("2026-04-10T00:00:00Z", now), "8 mo");
  assert.equal(fmt.age("2026-12-10T00:00:00Z", now), "New");
  assert.equal(fmt.age("", now), "–");
  assert.equal(fmt.age("not a date", now), "–");
  assert.equal(fmt.age("2030-01-01T00:00:00Z", now), "–");
});
test("tier boundaries", () => {
  assert.equal(fmt.tier(100), "high");
  assert.equal(fmt.tier(50), "high");
  assert.equal(fmt.tier(49), "mid");
  assert.equal(fmt.tier(30), "mid");
  assert.equal(fmt.tier(29), "low");
  assert.equal(fmt.tier(0), "low");
  assert.equal(fmt.tier(null), "none");
  assert.equal(fmt.tier(undefined), "none");
});
test("speed values read the way Chrome reports them", () => {
  assert.equal(fmt.seconds(2100), "2.1s");
  assert.equal(fmt.ms(180), "180ms");
  assert.equal(fmt.cls(0.04), "0.04");
  assert.equal(fmt.cls(0), "0");
});
