import { months, asOf } from "../../app/config";
import type { Dataset, ApplicationSettings } from "../../models";
import {
  mtbf,
  mttr,
  observed,
  risk,
  rpn,
  classify,
  energy,
  emissions,
  cost,
  savings,
} from "../../engineering";
export type Filters = {
  facility: string;
  category: string;
  equipment?: string;
  period: number;
};
const sum = <T>(rows: T[], fn: (r: T) => number) =>
  rows.reduce((total, r) => total + fn(r), 0);
export function summarize(d: Dataset, s: ApplicationSettings, f: Filters) {
  const assets = d.assets.filter(
    (a) =>
      (!f.equipment || a.id === f.equipment) &&
      (!f.facility || a.facilityId === f.facility) &&
      (!f.category || a.category === f.category),
  );
  const power = new Map(assets.map((a) => [a.id, a.ratedKW]));
  const included = (r: { assetId: string }) => power.has(r.assetId);
  const windowMonths = months.slice(-f.period);
  const during = (r: { assetId: string; date: string }) =>
    included(r) && windowMonths.includes(r.date.slice(0, 7));
  const orders = d.orders.filter(during),
    failures = d.failures.filter(during);
  const records = d.energy.filter(included);
  const history = windowMonths.map((month) => {
    const work = orders.filter((o) => o.date.startsWith(month));
    const readings = records.filter((e) => e.month === month);
    const kWh = sum(readings, (e) =>
      energy(power.get(e.assetId), e.factor, e.hours)!,
    );
    return {
      month: new Date(month + "-01T12:00Z").toLocaleString("en", {
        month: "short",
        timeZone: "UTC",
      }),
      orders: work.length,
      downtime: sum(work, (o) => o.downtimeH),
      hours: sum(readings, (e) => e.hours),
      kWh: Math.round(kWh * 100) / 100,
      carbon: Math.round(emissions(kWh, s.factor)! * 100) / 100,
      raw: kWh,
    };
  });
  const up = sum(history, (h) => h.hours),
    down = sum(history, (h) => h.downtime),
    total = sum(history, (h) => h.raw);
  const risks = d.risks.filter(included).map((r) => ({
    ...r,
    level: classify(risk(r.likelihood, r.severity)!, s.risk),
  }));
  const severe = risks.filter(
    (r) => r.level === "Critical" || r.level === "High",
  );
  const urgent = d.fmea
    .filter(included)
    .filter(
      (r) =>
        classify(rpn(r.severity, r.occurrence, r.detection)!, s.fmea) ===
        "Critical",
    );
  const alerts = [
    ...severe.map((r) => ({
      assetId: r.assetId,
      message: d.hazards.find((h) => h.id === r.hazardId)!.description,
      level: r.level,
    })),
    ...urgent.map((r) => ({
      assetId: r.assetId,
      message: r.mode + " · FMEA",
      level: "Critical",
    })),
  ].sort((a, b) => a.level.localeCompare(b.level));
  const tasks = d.tasks
    .filter(included)
    .filter((t) => !t.completed)
    .sort((a, b) => a.due.localeCompare(b.due));
  const attention = assets.filter(
    (a) =>
      a.condition !== "Normal" ||
      alerts.some((r) => r.assetId === a.id) ||
      tasks.some((t) => t.assetId === a.id && t.due < asOf),
  );
  const annual = sum(d.scenarios.filter(included), (scenario) =>
    sum(
      records.filter((e) => e.assetId === scenario.assetId),
      (e) => {
        const kw = power.get(e.assetId);
        return savings(
          energy(kw, e.factor, e.hours),
          energy(kw, scenario.improvedLoad, e.hours),
        )!;
      },
    ),
  );
  return {
    assets,
    history,
    risks,
    severe,
    alerts,
    attention,
    annual,
    upcoming: tasks.filter((t) => t.due >= asOf),
    overdue: tasks.filter((t) => t.due < asOf),
    open: d.incidents.filter(included).filter((i) => i.open && !i.nearMiss)
      .length,
    pending: d.actions.filter(included).filter((a) => !a.completed).length,
    availability: observed(up, down),
    mtbf: mtbf(up, failures.length),
    mttr: mttr(
      sum(orders, (o) => o.repairH),
      orders.filter((o) => o.type === "Corrective").length,
    ),
    total,
    carbon: emissions(total, s.factor),
    cost: cost(total, s.tariff),
  };
}
