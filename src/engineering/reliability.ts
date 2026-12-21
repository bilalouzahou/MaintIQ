import { asOf, months } from "../app/config";
import type {
  Asset,
  Dataset,
  FailureRecord,
  MaintenanceTask,
  Metric,
} from "../models";
import { mtbf, mttr, observed, inherent } from "./index";

export const sum = <T>(rows: T[], fn: (r: T) => number) =>
  rows.reduce((n, r) => n + fn(r), 0);
export function reliability(d: Dataset, assets: Asset[], period: string[]) {
  const ids = new Set(assets.map((a) => a.id));
  const during = (r: { assetId: string; date: string }) =>
    ids.has(r.assetId) && period.includes(r.date.slice(0, 7));
  const orders = d.orders.filter((o) => o.start && during(o)),
    failures = d.failures.filter(during);
  const repairs = orders.filter((o) => o.type === "Corrective" && o.completion);
  const exposure = d.energy.filter(
    (e) => ids.has(e.assetId) && period.includes(e.month),
  );
  const expected = sum(
    assets,
    (a) => period.filter((m) => m >= a.installed.slice(0, 7)).length,
  );
  const hours =
    expected && expected === exposure.length
      ? sum(exposure, (e) => e.hours)
      : null;
  const active = repairs.some((o) => o.repairH === null)
    ? null
    : sum(repairs, (o) => o.repairH ?? 0);
  const downtime = sum(orders, (o) => o.downtimeH);
  const between = mtbf(hours, failures.length),
    repair = mttr(active, repairs.length);
  return {
    orders,
    failures,
    hours,
    active,
    repairs: repairs.length,
    downtime,
    costEUR: sum(orders, (o) => o.costEUR),
    mtbf: between,
    mttr: repair,
    availability: observed(hours, downtime),
    inherent: inherent(between, repair),
  };
}
export type Basis = "count" | "downtimeH" | "costEUR";
export function pareto(d: Dataset, events: FailureRecord[], basis: Basis) {
  const groups = new Map<
    string,
    { cause: string; count: number; downtimeH: number; costEUR: number }
  >();
  for (const f of events) {
    const key = f.cause.toLowerCase();
    const row = groups.get(key) ?? {
      cause: f.cause,
      count: 0,
      downtimeH: 0,
      costEUR: 0,
    };
    const order = d.orders.find((o) => o.id === f.orderId);
    row.count++;
    row.downtimeH += order?.downtimeH ?? 0;
    row.costEUR += order?.costEUR ?? 0;
    groups.set(key, row);
  }
  const rows = [...groups.values()].sort((a, b) => b[basis] - a[basis]);
  const total = sum(rows, (r) => r[basis]);
  let running = 0;
  return rows.map((r) => {
    running += r[basis];
    return { ...r, cumulative: total ? 100 * (running / total) : null };
  });
}
export function overdue(t: MaintenanceTask) {
  return !t.completed && t.due < asOf;
}
export function schedule(d: Dataset, t: MaintenanceTask) {
  const old = d.tasks.find((p) => p.id === t.id);
  if (old?.completed) return d;
  const tasks = [...d.tasks.filter((p) => p.id !== t.id), t];
  if (
    t.completed &&
    t.intervalDays &&
    !tasks.some((p) => p.previousId === t.id)
  ) {
    const next = new Date(
      Math.max(Date.parse(t.due), Date.parse(asOf)) + 86400000 * t.intervalDays,
    );
    tasks.push({
      ...t,
      id: "PM-" + crypto.randomUUID(),
      previousId: t.id,
      completed: false,
      due: next.toISOString().slice(0, 10),
    });
  }
  return { ...d, tasks };
}
export function readings(d: Dataset, a: Asset, key: Metric) {
  const points =
    key === "hours"
      ? d.energy
          .filter((e) => e.assetId === a.id)
          .map((e) => ({ date: e.month, value: e.hours }))
      : d.measurements
          .filter((m) => m.assetId === a.id && m[key] != null)
          .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp))
          .map((m) => ({ date: m.timestamp.slice(0, 10), value: m[key]! }));
  return points.sort((x, y) => x.date.localeCompare(y.date));
}
export function severity(a: Asset, key: Metric, value: number) {
  const [warning, critical] = a.limits[key];
  return value >= critical ? "Critical" : value >= warning ? "Watch" : "Normal";
}
export function thresholdAlerts(d: Dataset, a: Asset) {
  return (Object.keys(a.limits) as Metric[]).flatMap((key) => {
    const last = readings(d, a, key).at(-1);
    if (!last) return [];
    const level = severity(a, key, last.value);
    return level === "Normal"
      ? []
      : [{ assetId: a.id, key, level, date: last.date }];
  });
}
export function pumpStudy(d: Dataset) {
  const pump = d.assets.find((a) => a.id === "PMP-001");
  return pump ? halfYears(d, pump) : [];
}
export function meanSample(d: Dataset, a: Asset, period: string[]) {
  const samples = readings(d, a, "vibrationMmS").filter((m) =>
    period.includes(m.date.slice(0, 7)),
  );
  return samples.length ? sum(samples, (m) => m.value) / samples.length : null;
}
export function halfYears(d: Dataset, pump: Asset) {
  return [months.slice(0, 6), months.slice(6)].map((period) => {
    return {
      ...reliability(d, [pump], period),
      period: period[0] + " – " + period[5],
      vibration: meanSample(d, pump, period),
    };
  });
}
