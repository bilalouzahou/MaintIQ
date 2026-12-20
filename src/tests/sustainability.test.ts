import { test, expect, vi } from "vitest";
import { defaults } from "../app/config";
import { seed } from "../data/demo";
import { Dataset, EfficiencyScenario } from "../models";
import {
  compare,
  resolve,
  estimate,
  potential,
  totals,
  groups,
  designPoint,
} from "../engineering/sustainability";
import { summarize } from "../modules/dashboard/summary";
const d = seed();
const p = {
  ...resolve(d, defaults, d.scenarios[0]),
  power: 75,
  nextPower: 75,
  hours: 6000,
  nextHours: 6000,
  load: 0.85,
  improvedLoad: 0.65,
  tariff: 0.12,
  investmentEUR: 12000,
  other: 200,
  extra: 1000,
};
test("annual cost, carbon, net and cumulative cash flow", () => {
  const r = compare(p);
  expect(r).toMatchObject({
    base: 382500,
    next: 292500,
    delta: 90000,
    baseKg: 153000,
    avoided: 36000,
    electric: 10800,
    net: 10000,
    years: 1.2,
  });
  expect(r.percent).toBeCloseTo(23.5294);
  expect(r.recovery[0].balance).toBe(-2000);
  expect(r.recovery[1].recovered).toBe(1);
});
test("zero duty, increased consumption and break even", () => {
  const r = compare({ ...p, hours: 0 });
  expect(r.percent).toBeNull();
  expect(r.delta).toBe(-292500);
  expect(r.avoided).toBeLessThan(0);
  expect(r.years).toBeNull();
  expect(compare({ ...p, extra: 11000 }).years).toBeNull();
  expect(compare({ ...p, investmentEUR: 0 }).years).toBe(0);
});
test("alternative, implemented and verified scenarios never compound", () => {
  expect(
    potential([
      p,
      { ...p, extra: 2000 },
      { ...p, status: "Implemented", other: 5000 },
      { ...p, status: "Verified", other: 6000 },
    ]),
  ).toEqual({ kWh: 90000, net: 10000, kg: 36000 });
});
test.each([
  { load: 1.1 },
  { hours: 8761 },
  { nextHours: -1 },
  { power: 0 },
  { nextPower: Infinity },
  { other: -1 },
  { description: " " },
  { factor: -1 },
])("rejects invalid plan %o", (change) => {
  expect(
    EfficiencyScenario.safeParse({ ...p, plan: { ...p, ...change } }).success,
  ).toBe(false);
});
test("monthly overrides reconcile with dashboard, Pareto and annual duty", () => {
  const data = seed();
  Object.assign(data.energy[0], { inputKW: 50, tariff: 0.25 });
  const rows = data.energy
    .filter((e) => e.assetId === p.assetId)
    .map((e) => estimate(e, data.assets[0], defaults));
  const t = totals(rows),
    report = summarize(data, defaults, {
      facility: "",
      category: "",
      equipment: p.assetId,
      period: 12,
    });
  expect(t.eur).toBeCloseTo(report.cost);
  expect(t.kWh).toBeCloseTo(report.total);
  expect(t.kg).toBeCloseTo(report.carbon!);
  const r = compare(resolve(data, defaults, data.scenarios[0]));
  expect(r.base).toBeCloseTo(t.kWh);
  expect(r.baseCost).toBeCloseTo(t.eur);
  expect(groups(rows, "month").at(-1)?.cumulative).toBeCloseTo(100);
  expect(totals([]).load).toBeNull();
});
test("duplicate month, invalid February and negative tariffs fail", () => {
  const data = seed();
  data.energy.push({ ...data.energy[0], id: "duplicate" });
  expect(Dataset.safeParse(data).success).toBe(false);
  data.energy.pop();
  data.energy[1].hours = 673;
  expect(Dataset.safeParse(data).success).toBe(false);
  data.energy[1].hours = 0;
  data.energy[1].tariff = -1;
  expect(Dataset.safeParse(data).success).toBe(false);
});
test("rated hydraulic, ventilation, compressor, motor, skid, machine and chiller units", () => {
  const points = d.assets.map((a) => designPoint(a).n);
  expect(points[0]).toBeCloseTo(44.9625);
  expect(points[2]).toBeCloseTo(2.4);
  expect(points[3]).toBe(3);
  expect(points[4]).toBeCloseTo(4000 / d.assets[4].values[0]);
  expect(points[5]).toBeCloseTo(
    (13500 * 60) / (2 * Math.PI * d.assets[5].values[0]),
  );
  expect(points[6]).toBeCloseTo(64.31, 1);
  expect(points[10]).toBeCloseTo(1 / 9);
});
test("version 4 logs persist with saved plan after reload, edit and removal", async () => {
  let raw = JSON.stringify({ version: 4, data: d, settings: defaults });
  vi.stubGlobal("localStorage", {
    getItem: () => raw,
    setItem: (_: string, v: string) => {
      raw = v;
    },
  });
  try {
    const store = await import("../store");
    const saved = EfficiencyScenario.parse({ ...p, plan: p });
    store.commit({ ...d, scenarios: [saved] });
    vi.resetModules();
    const restored = await import("../store");
    const data = restored.useStore.getState().data;
    expect(data.scenarios).toEqual([saved]);
    restored.commit({ ...data, scenarios: [{ ...saved, investmentEUR: 400 }] });
    expect(JSON.parse(raw).data.scenarios[0].investmentEUR).toBe(400);
    restored.commit({ ...data, scenarios: [] });
    expect(JSON.parse(raw).data.scenarios).toEqual([]);
  } finally {
    vi.unstubAllGlobals();
    vi.resetModules();
  }
});
