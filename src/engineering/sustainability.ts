import { energy, cost, emissions, reduction, savings, payback } from "./index";
import { sum } from "./reliability";
import type {
  Asset,
  Dataset,
  ApplicationSettings,
  EnergyRecord,
  EfficiencyScenario,
} from "../models";

export function estimate(e: EnergyRecord, a: Asset, s: ApplicationSettings) {
  const power = e.inputKW ?? a.ratedKW,
    tariff = e.tariff ?? s.tariff;
  const kWh = energy(power, e.factor, e.hours)!;
  return {
    ...e,
    power,
    tariff,
    kWh,
    eur: cost(kWh, tariff)!,
    kg: emissions(kWh, s.factor)!,
    category: a.category,
    facility: a.facilityId,
  };
}
type Reading = ReturnType<typeof estimate>;
export function totals(rows: Reading[]) {
  const hours = sum(rows, (r) => r.hours),
    capacity = sum(rows, (r) => r.power * r.hours),
    kWh = sum(rows, (r) => r.kWh);
  return {
    hours,
    kWh,
    eur: sum(rows, (r) => r.eur),
    kg: sum(rows, (r) => r.kg),
    load: capacity ? (100 * kWh) / capacity : null,
  };
}
export function groups(
  rows: Reading[],
  key: "assetId" | "facility" | "category" | "month",
) {
  const total = totals(rows).kWh;
  let running = 0;
  return Array.from(new Set(rows.map((r) => r[key])), (id) => ({
    id,
    ...totals(rows.filter((r) => r[key] === id)),
  }))
    .sort((a, b) =>
      key === "month" ? a.id.localeCompare(b.id) : b.kWh - a.kWh,
    )
    .map((r) => {
      running += r.kWh;
      return {
        ...r,
        share: total ? (100 * r.kWh) / total : null,
        cumulative: total ? (100 * running) / total : null,
      };
    });
}
export function resolve(
  d: Dataset,
  s: ApplicationSettings,
  row: EfficiencyScenario,
) {
  if (row.plan) return { ...row, ...row.plan };
  const a = d.assets.find((a) => a.id === row.assetId)!;
  const logs = d.energy
    .filter((e) => e.assetId === a.id)
    .map((e) => estimate(e, a, s));
  const t = totals(logs);
  const power = t.hours
    ? sum(logs, (r) => r.power * r.hours) / t.hours
    : a.ratedKW;
  return {
    ...row,
    power,
    nextPower: power,
    load: Math.min(1, (t.load ?? 0) / 100),
    hours: t.hours,
    nextHours: t.hours,
    tariff: t.kWh ? t.eur / t.kWh : s.tariff,
    factor: s.factor,
    extra: 0,
    other: 0,
    status: "Proposed" as const,
    description:
      (
        {
          Pump: "Trim excess pump flow",
          Compressor: "Reduce compressed air leaks",
          Cooling: "Optimize chiller sequencing",
        } as Record<string, string>
      )[a.category] ?? "Reduce idle load",
    assumptions:
      logs.length +
      " logged months as annual duty. Check equivalent service. Grid: " +
      s.source +
      " (" +
      s.year +
      ", " +
      s.region +
      ")",
  };
}
export type Case = ReturnType<typeof resolve>;
export function compare(p: Case) {
  const base = energy(p.power, p.load, p.hours)!,
    next = energy(p.nextPower, p.improvedLoad, p.nextHours)!;
  const difference = savings(base, next)!;
  const delta =
      Math.abs(difference) <= Number.EPSILON * Math.max(base, next) * 4
        ? 0
        : difference,
    electric = delta * p.tariff,
    net = electric + p.other - p.extra;
  return {
    base,
    next,
    delta,
    electric,
    net,
    percent: reduction(base, delta === 0 ? base : next),
    avoided: delta * p.factor,
    years: payback(p.investmentEUR, net),
    recovery: [1, 3, 5, 10].map((year) => ({
      year,
      balance: net * year - p.investmentEUR,
      recovered: p.investmentEUR
        ? Math.min(1, Math.max(0, (net * year) / p.investmentEUR))
        : 1,
    })),
    baseCost: base * p.tariff,
    nextCost: next * p.tariff,
    baseKg: base * p.factor,
    nextKg: next * p.factor,
  };
}
// Alternative proposals on one machine cannot be added together.
export function potential(cases: Case[]) {
  const chosen = new Map<string, ReturnType<typeof compare>>();
  for (const c of cases) {
    const r = compare(c);
    if (
      c.status === "Proposed" &&
      r.delta > 0 &&
      r.net > 0 &&
      r.net > (chosen.get(c.assetId)?.net ?? 0)
    )
      chosen.set(c.assetId, r);
  }
  const rows = Array.from(chosen.values());
  return {
    kWh: sum(rows, (r) => r.delta),
    net: sum(rows, (r) => r.net),
    kg: sum(rows, (r) => r.avoided),
  };
}
export function designPoint(a: Asset) {
  const [x, y, z] = a.values,
    p = a.ratedKW;
  switch (a.category) {
    case "Pump":
      return {
        label: "Hydraulic power · water at 1,000 kg/m³ · ρgQH",
        n: (1000 * 9.81 * x * y) / 3600000,
        u: "kW",
      };
    case "Ventilation":
      return {
        label: "Specific fan power · input / airflow",
        n: (p * 3600) / x,
        u: "kW/(m³/s)",
      };
    case "Compressor":
      return {
        label:
          "Specific energy · input / delivered volume rate at " + x + " bar",
        n: p / (60 * y),
        u: "kWh/m³",
      };
    case "Cooling":
      return { label: "Cooling COP · capacity / input", n: x / p, u: "" };
    case "Motor":
      return {
        label: "Shaft torque · 90% efficiency · 0.9P / angular speed",
        n: (900 * p * 60) / (2 * Math.PI * z),
        u: "N·m",
      };
    case "Rotating machinery":
      return {
        label: "Shaft torque · 90% drive efficiency · 0.9P / angular speed",
        n: (900 * p * 60) / (2 * Math.PI * x),
        u: "N·m",
      };
    case "Heat exchanger":
      return {
        label: "Auxiliary electrical input / transfer area",
        n: (p * 1000) / x,
        u: "W/m²",
      };
  }
}
