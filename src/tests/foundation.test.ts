import { test, expect } from "vitest";
import {
  mtbf,
  mttr,
  observed,
  inherent,
  risk,
  rpn,
  energy,
  cost,
  emissions,
  savings,
  reduction,
  payback,
  classify,
} from "../engineering";
import { seed } from "../data/demo";
import { ApplicationSettings, Dataset } from "../models";
import { defaults } from "../app/config";
import { summarize } from "../modules/dashboard/summary";
test("exposure and repair references", () => {
  expect(mtbf(2400, 6)).toBe(400);
  expect(mttr(36, 6)).toBe(6);
  expect(observed(2400, 36)).toBeCloseTo(98.52);
  expect(inherent(400, 6)).toBeCloseTo(98.52);
  expect(observed(0, 5)).toBe(0);
  expect(energy(10, 1, 0)).toBe(0);
});
test("risk and FMEA scales", () => {
  expect(rpn(8, 6, 5)).toBe(240);
  expect(risk(4, 5)).toBe(20);
  expect(
    [1, 4, 5, 11, 12, 19, 20, 25].map((n) => classify(n, defaults.risk)),
  ).toEqual([
    "Low",
    "Low",
    "Moderate",
    "Moderate",
    "High",
    "High",
    "Critical",
    "Critical",
  ]);
  expect(
    ApplicationSettings.safeParse({ ...defaults, risk: [5, 5, 22] }).success,
  ).toBe(false);
});
test("estimated annual consumption and project economics", () => {
  expect(energy(75, 0.85, 6000)).toBe(382500);
  expect(emissions(382500, 0.4)).toBe(153000);
  expect(cost(382500, 0.12)).toBe(45900);
  expect(savings(100, 80)).toBe(20);
  expect(reduction(100, 110)).toBe(-10);
  expect(payback(12000, 10800)).toBeCloseTo(1.11);
});
test.each([
  mtbf(10, 0),
  mttr(30, 0),
  mtbf(1, 1.5),
  observed(0, 0),
  inherent(null, 1),
  risk(6, 1),
  risk(1, 0),
  risk(2.5, 4),
  rpn(11, 2, 3),
  rpn(1, 0, 3),
  rpn(1, 2, 1.1),
  energy(10, 1.1, 10),
  energy(1, -0.2, 1),
  energy(1, 0.5, -1),
  cost(-1, 2),
  emissions(undefined, 0.4),
  savings(-3, 1),
  reduction(0, 1),
  payback(1, 0),
  payback(1, -1),
  cost(Infinity, 1),
])("unavailable case %#", (v) => expect(v).toBeNull());
const d = seed();
const all = { facility: "", category: "", period: 12 };
test("deterministic linked asset history", () => {
  expect(seed()).toEqual(d);
  expect(d.energy).toHaveLength(240);
  expect(d.failures).toHaveLength(30);
  expect(Dataset.safeParse({ ...d, assets: d.assets.slice(1) }).success).toBe(
    false,
  );
  expect(Dataset.safeParse({ ...d, hazards: [] }).success).toBe(false);
  expect(Dataset.safeParse({ ...d, orders: [] }).success).toBe(false);
});
test("fleet aggregation uses exposure, all downtime and active repairs separately", () => {
  const r = summarize(d, defaults, all);
  const hours = d.energy.reduce((n, e) => n + e.hours, 0);
  expect(r.mtbf).toBeCloseTo(hours / 30);
  expect(r.mttr).toBeCloseTo(
    d.orders.reduce((n, o) => n + (o.repairH ?? 0), 0) / 30,
  );
  expect(r.availability).toBeCloseTo(
    observed(
      hours,
      d.orders.reduce((n, o) => n + o.downtimeH, 0),
    )!,
  );
});
test("filter intersection and settings propagation", () => {
  const f = { facility: "F2", category: "Compressor", period: 3 };
  const a = summarize(d, defaults, f);
  expect(a.assets.map((x) => x.id)).toEqual(["CMP-001", "CMP-002"]);
  expect(a.history).toHaveLength(3);
  expect(a.total).toBeLessThan(
    summarize(d, defaults, { ...f, period: 12 }).total,
  );
  const b = summarize(
    d,
    { ...defaults, tariff: 0, factor: 0, risk: [2, 3, 4], fmea: [2, 3, 4] },
    f,
  );
  expect(b.cost).toBe(0);
  expect(b.carbon).toBe(0);
  expect(b.alerts.length).toBeGreaterThan(a.alerts.length);
});
test("equipment scope preserves fleet totals across partitions", () => {
  const parts = d.assets.map((a) =>
    summarize(d, defaults, { ...all, equipment: a.id }),
  );
  expect(
    parts.every(
      (p) =>
        p.assets.length === 1 &&
        p.alerts.every((a) => a.assetId === p.assets[0].id),
    ),
  ).toBe(true);
  const fleet = summarize(d, defaults, all);
  expect(parts.reduce((sum, p) => sum + p.total, 0)).toBeCloseTo(fleet.total);
  expect(parts.reduce((sum, p) => sum + p.alerts.length, 0)).toBe(
    fleet.alerts.length,
  );
  expect(defaults.dark).toBe(true);
});
