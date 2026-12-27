import { expect, test } from "vitest";
import { simulateDuty, simulateEnergy } from "../engineering/simulation";
const duty = {
  mtbf: 90,
  mttr: 10,
  scheduled: 1000,
  rate: 20,
  investment: 100,
  gain: 100,
  cut: 50,
};
test("annual duty uses scheduled hours and charges intervention once", () => {
  const r = simulateDuty(duty)!;
  expect(r.base).toEqual({
    mtbf: 90,
    mttr: 10,
    availability: 90,
    downtime: 100,
  });
  expect(r.next.mtbf).toBe(180);
  expect(r.next.mttr).toBe(5);
  expect(r.next.availability).toBeCloseTo((100 * 180) / 185);
  expect(r.saved).toBeCloseTo(100 - 5000 / 185);
  expect(r.net).toBeCloseTo((100 - 5000 / 185) * 20 - 100);
});
test("zero exposure, no improvement and ideal repair", () => {
  expect(simulateDuty({ ...duty, scheduled: 0 })?.net).toBe(-100);
  expect(simulateDuty({ ...duty, gain: 0, cut: 0 })?.saved).toBe(0);
  expect(simulateDuty({ ...duty, cut: 100 })?.next.availability).toBe(100);
  expect(simulateDuty({ ...duty, mttr: 0 })?.saved).toBe(0);
});
test.each([
  { mtbf: 0 },
  { mttr: -1 },
  { cut: 101 },
  { gain: NaN },
  { rate: Infinity },
  { scheduled: 8761 },
  { investment: -1 },
])("invalid duty %o", (bad) => {
  expect(simulateDuty({ ...duty, ...bad })).toBeNull();
});
test("constant power with unchanged operating hours", () => {
  const input = { power: 50, hours: 4000, price: 0.12, cut: 20 };
  expect(simulateEnergy(input)).toEqual({
    base: 200000,
    next: 160000,
    saved: 40000,
    annual: 4800,
  });
  expect(simulateEnergy({ ...input, cut: 100 })?.next).toBe(0);
  expect(simulateEnergy({ ...input, hours: 0 })?.annual).toBe(0);
  for (const bad of [
    { power: -1 },
    { hours: 8761 },
    { price: NaN },
    { cut: 101 },
  ])
    expect(simulateEnergy({ ...input, ...bad })).toBeNull();
});
