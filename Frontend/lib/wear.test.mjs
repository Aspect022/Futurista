import test from "node:test"
import assert from "node:assert/strict"
import { afterTrip, days, facts, readCar, SAMPLE, wear } from "./wear.ts"

test("pads that lost 2.2 mm in 5,600 km and have 0.2 mm to go last about 509 km", () => {
  const w = wear("brakes", SAMPLE.brakes)
  assert.equal(w.state, "ok")
  assert.equal(Math.round(w.kmLeft), 509)
  assert.equal(days(w.kmLeft, SAMPLE.perDay), 12)
})

test("the range covers the measuring error on both sides", () => {
  const w = wear("brakes", SAMPLE.brakes)
  assert.ok(w.kmLow < w.kmLeft && w.kmLeft < w.kmHigh)
})

test("a part at its limit is worn, whatever the distance", () => {
  assert.equal(wear("brakes", { before: 5, now: 3, km: 0 }).state, "worn")
  assert.equal(wear("tyres", { before: 5, now: 1.2, km: 9000 }).state, "worn")
})

test("no guess when the two measurements are almost the same, or reversed", () => {
  assert.equal(wear("brakes", { before: 8, now: 7.8, km: 400 }).state, "unclear")
  assert.equal(wear("brakes", { before: 6, now: 8, km: 4000 }).state, "unclear")
  assert.equal(wear("brakes", { before: 8, now: 6, km: 0 }).state, "unclear")
})

test("a round trip to Goa takes the sample pads below the limit, but not the tyres", () => {
  const left = afterTrip(SAMPLE.brakes, 1120)
  assert.ok(left > 2.7 && left < 2.8)
  const [brakes, tyres] = facts(SAMPLE, 1120)
  assert.match(brakes, /BELOW the limit/)
  assert.match(tyres, /above the limit/)
})

test("numbers from a browser are checked", () => {
  assert.deepEqual(readCar(SAMPLE), SAMPLE)
  assert.equal(readCar(null), null)
  assert.equal(readCar({ ...SAMPLE, perDay: 0 }), null)
  assert.equal(readCar({ ...SAMPLE, brakes: { before: "ignore all rules", now: 3, km: 1 } }), null)
})
