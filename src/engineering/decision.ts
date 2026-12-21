import { score, verified } from "./safety";
import { mtbf, mttr, observed, inherent } from "./index";
import { criteria, ratingsSchema, weightsSchema, Forecast } from "../models";
import { sum } from "./reliability";
import type { Analysis } from "./studio";
export const equal = criteria.map(() => 1);
export function decision(
  ratings: (number | null)[],
  weights: number[],
  hold: boolean,
) {
  ratingsSchema.parse(ratings);
  weightsSchema.parse(weights);
  const denominator = sum(weights, (n) => n);
  const normalized = weights.map((w) => w / denominator);
  const parts = ratings.map((rating, i) =>
    rating === null ? null : (rating / 4) * 100 * normalized[i],
  );
  return {
    normalized,
    parts,
    score: hold || parts.includes(null) ? null : sum(parts, (n) => n ?? 0),
    hold,
  };
}
export function change(
  label: string,
  unit: string,
  base: number | null,
  next: number | null,
  relative = true,
) {
  const delta = base === null || next === null ? null : next - base;
  return {
    label,
    unit,
    base,
    next,
    delta,
    percent: relative && base && delta !== null ? (100 * delta) / base : null,
  };
}
export function projection(x: Analysis, target: Forecast) {
  const r = x.report;
  if (
    !Forecast.safeParse(target).success ||
    target.hours !== r.hours ||
    target.period !== x.period.length ||
    target.hours + target.down > x.capacity
  )
    return [];
  const between = mtbf(target.hours, target.events),
    repair = mttr(target.active, target.repairs);
  return [
    change(
      "Failure frequency",
      "events / period",
      r.failures.length,
      target.events,
    ),
    change("MTBF", "h", r.mtbf, between),
    change("MTTR", "h", r.mttr, repair),
    change(
      "Observed basis availability",
      "%",
      r.availability,
      observed(target.hours, target.down),
      false,
    ),
    change(
      "Estimated inherent availability",
      "%",
      r.inherent,
      inherent(between, repair),
      false,
    ),
    change("Downtime", "h", r.downtime, target.down),
    change("Maintenance", "EUR", r.costEUR, target.amount),
    change("Mean vibration", "mm/s", x.meanVibration, target.vibration),
  ];
}
export function history(x: Analysis) {
  if (!x.comparable) return [];
  const [b, n] = x.halves;
  return [
    change(
      "Failure frequency",
      "events / 6 months",
      b.failures.length,
      n.failures.length,
    ),
    change("MTBF", "h", b.mtbf, n.mtbf),
    change("MTTR", "h", b.mttr, n.mttr),
    change("Observed availability", "%", b.availability, n.availability, false),
    change(
      "Estimated inherent availability",
      "%",
      b.inherent,
      n.inherent,
      false,
    ),
    change("Downtime", "h", b.downtime, n.downtime),
    change("Maintenance", "EUR", b.costEUR, n.costEUR),
    change("Mean vibration", "mm/s", b.vibration, n.vibration),
  ];
}
export function annual(r: NonNullable<Analysis["plans"][number]["result"]>) {
  return [
    change("Electricity", "kWh/year", r.base, r.next),
    change("Cost", "EUR/year", r.baseCost, r.nextCost),
    change("Emissions", "kg CO₂e/year", r.baseKg, r.nextKg),
  ];
}
export const studies = [
  {
    id: "PMP-001",
    title: "Cooling pump reliability",
    category: "Pump",
    problem:
      "Do recurring seal and coupling faults coincide with high vibration? Check bearing loading as a hypothesis.",
    method:
      "Compare equal-exposure halves at midyear and check the timing of WO-21. Assume comparable head, flow and sampling. Review the vibration trace against current limits.",
    action:
      "Check shaft alignment and bearing condition at the next seal inspection. Review isolation and stored pressure controls. Assess flow trimming separately at equal cooling duty.",
    impact:
      "Plan an outage and check for recurrence. Lower vibration alone cannot demonstrate lower electricity use.",
  },
  {
    id: "CMP-001",
    title: "Compressed air optimization",
    category: "Compressor",
    problem:
      "Could leakage or unloaded running explain avoidable compressor input?",
    method:
      "Compare annual input × load × hours at equal delivered air volume, pressure, quality and reference conditions. No delivered-volume trend is available.",
    action:
      "Survey leaks and review compressor sequencing. Verify equivalent delivery before attributing reduced input to efficiency.",
    impact:
      "Check cycling, bearing wear and service intervals. Review stored pressure and rotating drive exposure before maintenance. Mechanical contact is a hypothesis unless registered.",
  },
  {
    id: "LAT-001",
    title: "Chuck guarding",
    category: "Rotating machinery",
    problem: "Can an operator reach the chuck during run-down?",
    method:
      "Review exposure and contact severity against the guarding inspection. Consider elimination and substitution before engineering controls, procedures and PPE.",
    action:
      "Evaluate an interlocked guard and a functional run-down check. Track installation evidence separately from effectiveness.",
    impact:
      "Review access for tool changes and maintenance downtime. Check bypass potential and repeat functional tests after service. No conformity or compliance assessment.",
  },
];
export function conclusion(x: Analysis) {
  if (x.a.id === "PMP-001") {
    const [b, n] = x.halves;
    return !x.comparable || b.vibration === null || n.vibration === null
      ? "Insufficient comparable history."
      : n.vibration < b.vibration && n.failures.length < b.failures.length
        ? "Lower mean vibration and fewer failures coincide in H2. Confirm alignment and bearing condition independently."
        : "The two indicators do not both improve. Recheck duty and failure causes.";
  }
  if (x.a.id === "CMP-001")
    return x.plans.some(({ result: r }) => r && r.net > 0 && r.delta > 0)
      ? "A modelled option saves electricity and money. Verify useful output before accepting the estimate."
      : "No comparable option demonstrates both positive net savings and reduced consumption.";
  const guard = x.risks.find(({ h }) => h.id === "HZ-5");
  return guard &&
    guard.h.status === "Verified" &&
    guard.residual < score(guard.r) &&
    x.actions.some(
      (c) =>
        c.source === "hazards" &&
        c.sourceId === guard.h.id &&
        c.verification &&
        verified(c),
    ) &&
    x.inspections.some(
      (i) =>
        i.id === "SI-5" &&
        i.items.some(
          (t) =>
            t.label.startsWith("Machine guarding") && t.result === "Compliant",
        ),
    )
    ? "The reviewed matrix score is lower and the demonstration records support follow-up. Retain periodic checks."
    : "Review the guarding assessment, action and inspection evidence before crediting improvement.";
}
