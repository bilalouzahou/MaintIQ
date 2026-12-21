import { months, asOf } from "../app/config";
import {
  metrics,
  sources,
  type Asset,
  type Dataset,
  type ApplicationSettings,
  type Metric,
} from "../models";
import {
  halfYears,
  meanSample,
  readings,
  reliability,
  overdue,
  severity,
} from "./reliability";
import {
  activeRisk,
  score,
  priority,
  compliance,
  late,
  verified,
  recommendation,
} from "./safety";
import {
  compare,
  resolve,
  estimate,
  totals,
  designPoint,
} from "./sustainability";
import { classify } from "./index";

export type Source = (typeof sources)[number];
export const origin: Record<Source, string> = {
  measurements: "assets?tab=1",
  failures: "reliability?tab=1",
  orders: "reliability?tab=3",
  tasks: "reliability?tab=2",
  fmea: "reliability?tab=4",
  hazards: "safety?tab=1",
  risks: "safety?tab=1",
  controls: "safety?tab=1",
  incidents: "safety?tab=2",
  inspections: "safety?tab=3",
  actions: "safety?tab=4",
  energy: "energy?tab=0",
  scenarios: "energy?tab=3",
};
export function links(d: Dataset, id: string) {
  return sources.flatMap((table) =>
    d[table]
      .filter((r) => r.assetId === id)
      .map((record) => ({
        table,
        record,
        id: table + "/" + record.id,
        name: table + " · " + record.id,
      })),
  );
}
export type Finding = {
  id: string;
  assetId: string;
  domain: "Reliability" | "Safety" | "Energy";
  title: string;
  level: string;
  rule: string;
  refs: string[];
  date: string;
  suggestion: string;
  assumption: string;
  limitation: string;
};
export function investigate(
  d: Dataset,
  s: ApplicationSettings,
  a: Asset,
  span = 12,
) {
  const matches = (r: { assetId: string }) => r.assetId === a.id;
  const period = months.slice(-span),
    report = reliability(d, [a], period);
  const logs = d.energy.filter(matches).map((e) => estimate(e, a, s));
  const rows = logs.filter((e) => period.includes(e.month));
  const findings: Finding[] = [];
  function add(
    domain: Finding["domain"],
    title: string,
    level: string,
    rule: string,
    refs: string[],
    suggestion: string,
    date = asOf,
  ) {
    findings.push({
      id: JSON.stringify([a.id, title, ...refs.slice().sort()]),
      assetId: a.id,
      domain,
      title,
      level,
      rule,
      refs,
      date,
      suggestion,
      assumption:
        domain === "Energy"
          ? "Equivalent useful output and tariff basis assumed"
          : domain === "Safety"
            ? "Stored reviews and demonstration scales apply"
            : "Recorded events and configured limits apply",
      limitation:
        domain === "Energy"
          ? "Duty estimates only, no metered proof"
          : domain === "Safety"
            ? "Screening only, no safety clearance"
            : "Synthetic history cannot establish cause",
    });
  }
  const channels = (Object.keys(metrics) as Metric[]).map((key) => {
    const point = readings(d, a, key).at(-1);
    const level = point ? severity(a, key, point.value) : "Unavailable";
    if (point && level !== "Normal") {
      const source =
        key === "hours"
          ? "energy/" + logs.find((e) => e.month === point.date)!.id
          : "measurements/" +
            d.measurements
              .filter((m) => matches(m) && m[key] != null)
              .sort((x, y) => Date.parse(x.timestamp) - Date.parse(y.timestamp))
              .at(-1)!.id;
      add(
        "Reliability",
        metrics[key] + " limit",
        level,
        point.value + " ≥ " + a.limits[key][level === "Critical" ? 1 : 0],
        [source],
        "Confirm sensor basis and inspect operating duty",
        point.date,
      );
    }
    return { key, point, level };
  });
  if (report.failures.length >= 2)
    add(
      "Reliability",
      "Recurring failures",
      "High",
      report.failures.length + " ≥ 2 in " + span + " months",
      report.failures.map((f) => "failures/" + f.id),
      "Group by cause and inspect repeat work",
    );
  if (report.downtime >= 24)
    add(
      "Reliability",
      "Extended downtime",
      "High",
      report.downtime + " h ≥ 24 h in " + span + " months",
      report.orders.map((o) => "orders/" + o.id),
      "Separate waiting time from active repair",
    );
  for (const t of d.tasks.filter(matches))
    if (t.type === "Preventive" && overdue(t))
      add(
        "Reliability",
        "Overdue preventive work",
        "Watch",
        t.due + " < " + asOf + " and open",
        ["tasks/" + t.id],
        t.task,
      );
  const risks = d.risks.filter(matches).map((r) => {
    const h = d.hazards.find((h) => h.id === r.hazardId)!;
    const active = activeRisk(d, r),
      residual = score(r.residual);
    const refs = ["hazards/" + h.id, "risks/" + r.id];
    if (Math.max(active, residual) >= s.risk[1])
      add(
        "Safety",
        "Elevated current or residual risk",
        classify(Math.max(active, residual), s.risk),
        "Current " +
          active +
          ", residual " +
          residual +
          " · high ≥ " +
          s.risk[1] +
          ", critical ≥ " +
          s.risk[2],
        refs,
        "Review exposure and controls separately",
      );
    const controls = d.controls.filter((c) => c.hazardId === h.id);
    if (
      h.status !== "Verified" ||
      controls.some((c) => c.status !== "Verified")
    )
      add(
        "Safety",
        "Effectiveness pending",
        "Watch",
        "Assessment or measure lacks Verified status",
        [...refs, ...controls.map((c) => "controls/" + c.id)],
        "Request functional evidence",
      );
    return { h, r, active, residual, controls };
  });
  const modes = d.fmea.filter(matches).map((f) => {
    const action = recommendation(d, f),
      current = verified(action) ? f.revised : f;
    if (current.severity >= 9 || priority(current) >= s.fmea[2])
      add(
        "Safety",
        "Serious failure mode",
        "Critical",
        "Active severity " +
          current.severity +
          " ≥ 9 or RPN " +
          priority(current) +
          " ≥ " +
          s.fmea[2],
        ["fmea/" + f.id, "actions/" + action.id],
        action.action,
      );
    return { f, action };
  });
  const actions = d.actions.filter(matches);
  for (const c of actions)
    if (late(c))
      add(
        "Safety",
        "Overdue action",
        c.priority === "Urgent" ? "Critical" : "High",
        c.due + " < " + asOf + " and incomplete",
        ["actions/" + c.id],
        c.action,
      );
  const inspections = d.inspections.filter(matches);
  for (const i of inspections) {
    const missing = compliance(i.items).failed.filter(
      (item) =>
        !actions.some(
          (c) =>
            c.source === "inspections" &&
            c.sourceId === i.id &&
            c.itemId === item.id &&
            c.type === "Corrective" &&
            verified(c),
        ),
    );
    if (missing.length)
      add(
        "Safety",
        "Inspection follow-up",
        "High",
        missing.length + " failed items without verified corrective action > 0",
        ["inspections/" + i.id],
        "Review " + missing.map((m) => m.label).join(", "),
      );
  }
  const plans = d.scenarios.filter(matches).map((row) => {
    const p = resolve(d, s, row);
    const result =
      (row.plan || logs.length === 12) &&
      p.hours > 0 &&
      p.load > 0 &&
      p.nextHours > 0 &&
      p.improvedLoad > 0
        ? compare(p)
        : null;
    if (result && p.status === "Proposed" && result.delta > 0)
      add(
        "Energy",
        "Potential electricity savings",
        "Opportunity",
        result.base + " − " + result.next + " kWh/year > 0",
        [
          "scenarios/" + p.id,
          ...(row.plan ? [] : logs.map((e) => "energy/" + e.id)),
        ],
        "Verify equivalent service and net savings",
      );
    return { p, result };
  });
  const meanVibration = meanSample(d, a, period);
  const capacity =
    (Date.parse("2026-01-01") -
      Math.max(Date.parse(period[0] + "-01"), Date.parse(a.installed))) /
    3600000;
  const halves = halfYears(d, a);
  const [b, n] = halves;
  const comparable =
    !!b.hours && b.hours === n.hours && a.installed <= "2025-01-01";
  if (
    comparable &&
    b.availability !== null &&
    n.availability !== null &&
    n.availability < b.availability
  )
    add(
      "Reliability",
      "Availability decline",
      "Watch",
      "H2 " +
        n.availability +
        "% < H1 " +
        b.availability +
        "% at " +
        b.hours +
        " h each",
      [
        ...logs.map((e) => "energy/" + e.id),
        ...[...b.orders, ...n.orders].map((o) => "orders/" + o.id),
      ],
      "Check stops and demand equivalence",
    );
  const safety = findings.filter(
    (f) => f.domain === "Safety" && f.level !== "Watch",
  );
  return {
    a,
    period,
    report,
    channels,
    risks,
    modes,
    actions,
    inspections,
    plans,
    halves,
    meanVibration,
    capacity,
    comparable,
    safety,
    findings,
    records: links(d, a.id),
    design: designPoint(a),
    energy: rows.length ? totals(rows) : null,
    count: rows.length,
    incidents: d.incidents.filter(matches),
    tasks: d.tasks.filter(matches),
  };
}
export type Analysis = ReturnType<typeof investigate>;
