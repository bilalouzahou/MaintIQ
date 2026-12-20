import { test, expect, vi } from "vitest";
import { defaults, months, asOf } from "../app/config";
import { seed } from "../data/demo";
import { Dataset, WorkOrder } from "../models";
import {
  reliability,
  pumpStudy,
  pareto,
  schedule,
  overdue,
} from "../engineering/reliability";
import { summarize } from "../modules/dashboard/summary";
const scope = { facility: "", category: "", period: 12 };
test("equal pump exposure before and after alignment", () => {
  const [before, after] = pumpStudy(seed());
  expect(before).toMatchObject({
    hours: 2700,
    mtbf: 900,
    mttr: 6,
    downtime: 24,
    vibration: 8,
  });
  expect(after).toMatchObject({
    hours: 2700,
    mtbf: 2700,
    mttr: 2,
    downtime: 4,
    vibration: 2.5,
  });
  expect(before.availability).toBeCloseTo(270000 / 2724);
  expect(after.inherent).toBeCloseTo(270000 / 2702);
});
test("missing exposure or repair duration stays unknown", () => {
  const d = seed();
  d.orders[0].repairH = null;
  d.energy.shift();
  expect(reliability(d, d.assets, months)).toMatchObject({
    mtbf: null,
    mttr: null,
    availability: null,
    inherent: null,
  });
  expect(reliability(d, [d.assets[0]], ["2025-12"])).toMatchObject({
    mtbf: null,
    mttr: null,
    availability: 100,
    downtime: 0,
  });
});
test("ongoing order adds downtime and cost once but no completed repair", () => {
  const d = seed();
  Object.assign(d.orders[0], { completion: undefined, status: "In progress" });
  const r = reliability(Dataset.parse(d), [d.assets[0]], [months[0]]);
  expect(r).toMatchObject({
    downtime: 8,
    costEUR: 660,
    repairs: 0,
    mttr: null,
    mtbf: 450,
  });
  d.failures.push({ ...d.failures[0], id: "duplicate" });
  expect(Dataset.safeParse(d).success).toBe(false);
});
test("cause ranking pools repeated events and handles no cost", () => {
  const d = seed(),
    events = d.failures.filter((f) => f.assetId === "PMP-001");
  for (const basis of ["count", "costEUR", "downtimeH"] as const) {
    const rows = pareto(d, events, basis);
    expect(rows[0][basis]).toBeGreaterThan(rows[1][basis]);
    expect(rows[1].cumulative).toBe(100);
  }
  expect(pareto(d, events, "count")[0].cumulative).toBe(75);
  expect(pareto(d, events, "downtimeH")[0].cumulative).toBeCloseTo(2400 / 28);
  expect(
    pareto(d, [{ ...events[0], orderId: undefined }], "costEUR")[0].cumulative,
  ).toBeNull();
});
test("fixed overdue cutoff, rescheduling and idempotent recurrence", () => {
  const d = seed(),
    t = d.tasks[0];
  expect(overdue(t)).toBe(true);
  expect(overdue({ ...t, due: asOf })).toBe(false);
  const done = { ...t, completed: true };
  const next = schedule(d, done);
  expect(schedule(next, done).tasks).toHaveLength(21);
  expect(next.tasks.at(-1)?.due).toBe("2026-03-31");
  expect(summarize(next, defaults, scope).overdue.length).toBe(
    summarize(d, defaults, scope).overdue.length - 1,
  );
  expect(schedule(d, { ...done, due: "2026-01-01" }).tasks.at(-1)?.due).toBe(
    "2026-04-01",
  );
  expect(schedule(d, { ...done, intervalDays: 0 }).tasks).toHaveLength(20);
});
test.each([
  { repairH: 10 },
  { completion: "2025-01-09" },
  { costEUR: -1 },
  { notes: " " },
  { start: undefined },
  { status: "Pending" },
  { completion: "2026-01-01" },
])("rejects invalid work order %#", (patch) => {
  expect(WorkOrder.safeParse({ ...seed().orders[0], ...patch }).success).toBe(
    false,
  );
});
test("allow unlinked assets but reject orphans and cross-asset links", () => {
  const d = seed();
  d.assets.push({ ...d.assets[0], id: "new" });
  expect(Dataset.safeParse(d).success).toBe(true);
  d.assets.pop();
  d.orders[0].taskId = d.tasks[1].id;
  expect(Dataset.safeParse(d).success).toBe(false);
  delete d.orders[0].taskId;
  d.assets.shift();
  expect(Dataset.safeParse(d).success).toBe(false);
});
test("edited failure and threshold alerts survive storage reload", async () => {
  let raw = JSON.stringify({
    version: 2,
    settings: { ...defaults, dark: false },
  });
  vi.stubGlobal("localStorage", {
    getItem: () => raw,
    setItem: (_: string, v: string) => {
      raw = v;
    },
  });
  try {
    const store = await import("../store");
    const d = structuredClone(store.useStore.getState().data);
    const before = summarize(d, defaults, scope);
    d.measurements[11].vibrationMmS = 8;
    d.failures.push({
      assetId: "PMP-001",
      id: "new",
      cause: "Seal",
      date: asOf,
    });
    store.commit(d);
    vi.resetModules();
    const { data, settings } = (await import("../store")).useStore.getState();
    const after = summarize(data, settings, scope);
    expect(settings.dark).toBe(false);
    expect(after.mtbf).toBeCloseTo((before.mtbf! * 30) / 31);
    expect(after.alerts.length).toBe(before.alerts.length + 1);
    expect(after.availability).toBe(before.availability);
  } finally {
    vi.unstubAllGlobals();
    vi.resetModules();
  }
});
