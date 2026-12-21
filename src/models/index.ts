import { z } from "zod";
import { quantity, load, riskScale, fmeaScale } from "../engineering";
import { asOf, months } from "../app/config";
const text = z.string().trim().min(1),
  id = text,
  date = z.iso.date(),
  assetId = id;
const record = { id, assetId },
  event = { ...record, date };
const thresholds = (max: number) =>
  z
    .array(z.number().int().min(2).max(max))
    .length(3)
    .refine(([a, b, c]) => a < b && b < c, "Thresholds must increase");
export const ApplicationSettings = z.object({
  name: text.max(32),
  dark: z.boolean(),
  tariff: quantity.max(1000),
  factor: quantity.max(1000),
  year: z.number().int().min(1900).max(2025).default(2025),
  region: text.default("Synthetic facility grid"),
  basis: text.default("Illustrative constant grid mix"),
  source: text,
  risk: thresholds(25),
  fmea: thresholds(1000),
});
export const Facility = z.object({ id, name: text });

export const specs = {
  Pump: ["Rated flow (m³/h)", "Rated head (m)", "Speed (rpm)"],
  Motor: ["Voltage (V)", "Current (A)", "Speed (rpm)"],
  Compressor: ["Operating pressure (bar)", "Airflow (m³/min)"],
  Cooling: ["Cooling capacity (kW)"],
  Ventilation: ["Airflow (m³/h)"],
  "Heat exchanger": ["Transfer area (m²)"],
  "Rotating machinery": ["Speed (rpm)"],
};
export const metrics = {
  vibrationMmS: "Vibration (mm/s)",
  temperatureC: "Temperature (°C)",
  pressureBar: "Pressure (bar)",
  powerKW: "Electrical power (kW)",
  hours: "Monthly operation (h)",
};
export type Metric = keyof typeof metrics;
const limit = z
  .tuple([quantity, quantity])
  .refine(([a, b]) => a < b, "Critical limit must exceed warning");
const historical = date.refine(
  (v) => v <= asOf,
  "Date exceeds simulation date",
);
export function defaultLimits(ratedKW: number): Asset["limits"] {
  return {
    vibrationMmS: [4.5, 7.1],
    temperatureC: [75, 90],
    pressureBar: [9, 11],
    powerKW: [ratedKW, ratedKW * 1.15],
    hours: [600, 660],
  };
}
export const Asset = z
  .object({
    id,
    name: text,
    category: z.enum(Object.keys(specs) as (keyof typeof specs)[]),
    manufacturer: text,
    model: text,
    location: text,
    installed: historical,
    criticality: z.enum(["Low", "Medium", "High", "Critical"]),
    values: z.array(quantity.positive()),
    limits: z.object({
      vibrationMmS: limit,
      temperatureC: limit,
      pressureBar: limit,
      powerKW: limit,
      hours: limit,
    }),
    facilityId: id,
    ratedKW: quantity.positive(),
    status: z.enum(["Operational", "Maintenance", "Offline"]),
    condition: z.enum(["Normal", "Watch", "Critical"]),
  })
  .refine(
    (a) => a.values.length === specs[a.category].length,
    "Check category specifications",
  );
const origin = z.enum(["Simulated", "Observed", "Estimated"]);
export const EquipmentMeasurement = z.object({
  ...record,
  timestamp: z.iso.datetime().refine((t) => months.includes(t.slice(0, 7))),
  powerKW: quantity,
  pressureBar: quantity.optional(),
  origin,
  vibrationMmS: quantity,
  temperatureC: z.number().min(-273.15),
});

const assignment = {
  type: z.enum(["Preventive", "Corrective"]),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]),
  technician: text,
};
export const MaintenanceTask = z.object({
  ...record,
  ...assignment,
  due: date,
  task: text,
  completed: z.boolean(),
  durationH: quantity.positive(),
  intervalDays: quantity.int().max(36500),
  previousId: id.optional(),
});
export const WorkOrder = z
  .object({
    ...event,
    ...assignment,
    taskId: id.optional(),
    problem: text,
    planned: date,
    start: historical.optional(),
    completion: historical.optional(),
    notes: z.string().trim(),
    status: z.enum(["Pending", "Planned", "In progress", "Completed"]),
    repairH: quantity.nullable(),
    downtimeH: quantity,
    costEUR: quantity,
  })
  .refine(
    (o) => (o.repairH ?? 0) <= o.downtimeH,
    "Active repair exceeds downtime",
  )
  .refine(
    (o) => o.type === "Corrective" || !o.repairH,
    "Preventive work has no active repair hours",
  )
  .refine(
    (o) =>
      Boolean(o.start) === ["In progress", "Completed"].includes(o.status) &&
      Boolean(o.completion) === (o.status === "Completed") &&
      (!o.completion || !!o.notes),
    "Check status, actual dates and completed resolution",
  )
  .refine(
    (o) =>
      (!o.start || (o.start >= "2025-01-01" && o.planned <= o.start)) &&
      o.date === (o.start ?? o.planned) &&
      (!o.completion || (!!o.start && o.start <= o.completion)),
    "Use planned start ≤ actual start ≤ completion in the observation year",
  )
  .refine(
    (o) =>
      o.start
        ? o.downtimeH <=
          24 +
            (Date.parse(o.completion ?? asOf) - Date.parse(o.start)) / 3600000
        : !o.downtimeH && !o.costEUR,
    "Check downtime against actual dates and exclude unstarted costs",
  );
export const FailureRecord = z.object({
  ...record,
  date: historical,
  orderId: id.optional(),
  cause: text,
});

const ratings = {
  severity: fmeaScale,
  occurrence: fmeaScale,
  detection: fmeaScale,
};
export const FMEARecord = z.object({
  ...record,
  ...ratings,
  revised: z.object(ratings),
  function: text,
  mode: text,
  cause: text,
  local: text,
  system: text,
  prevention: text,
  detectionControl: text,
  justification: text,
});
const scoped = { id, assetId: z.string() };
export const categories = [
  "Mechanical",
  "Electrical",
  "Thermal",
  "Chemical",
  "Ergonomic",
  "Fire",
  "Pressure-related",
  "Environmental",
] as const;
export const hierarchy = [
  "Elimination",
  "Substitution",
  "Engineering controls",
  "Administrative controls",
  "Personal protective equipment",
] as const;
export const Hazard = z
  .object({
    ...scoped,
    facilityId: id,
    location: text,
    category: z.enum(categories),
    description: text,
    scenario: text,
    personnel: text,
    consequences: text,
    owner: text,
    date: historical,
    review: date,
    status: z.enum(["Under review", "Proposed", "Verified"]),
  })
  .refine((h) => h.review >= h.date, "Review must follow assessment");
const pair = { likelihood: riskScale, severity: riskScale };
export const RiskAssessment = z.object({
  ...scoped,
  hazardId: id,
  ...pair,
  residual: z.object(pair),
  justification: text,
});
const evidence = {
  owner: text,
  due: date,
  evidence: z.string().trim(),
  verification: z.string().trim(),
};
export const ControlMeasure = z
  .object({
    ...scoped,
    ...evidence,
    hazardId: id,
    control: text,
    level: z.enum(hierarchy),
    stage: z.enum(["Existing", "Additional"]),
    status: z.enum(["Proposed", "Implemented", "Verified"]),
  })
  .refine(
    (c) =>
      (c.stage !== "Existing" || c.status !== "Proposed") &&
      (c.status === "Proposed" || !!c.evidence) &&
      (c.status !== "Verified" || !!c.verification),
    "Existing controls require implementation, implemented controls need evidence and verified controls need a review",
  );
const uniqueRows = (rows: { id: string }[]) =>
  new Set(rows.map((r) => r.id)).size === rows.length;
export const Incident = z
  .object({
    ...record,
    date: historical,
    location: text,
    nearMiss: z.boolean(),
    description: text,
    actual: text,
    potential: text,
    immediate: text,
    investigator: text,
    status: z.enum(["Reported", "Investigating", "Closed"]),
    factors: text,
    whys: z
      .array(
        z.object({
          id,
          question: text,
          answer: text,
          evidence: text,
          cause: z.string().trim(),
        }),
      )
      .refine(uniqueRows),
  })
  .refine(
    (i) => i.status !== "Closed" || i.whys.some((w) => w.cause),
    "Identify a cause before closing",
  );
export const outcomes = [
  "Compliant",
  "Non-compliant",
  "Not applicable",
  "Not assessed",
] as const;
export const SafetyInspection = z.object({
  ...record,
  date: historical,
  items: z
    .array(z.object({ id, label: text, result: z.enum(outcomes) }))
    .min(1)
    .refine(uniqueRows),
});
export const statuses = [
  "Open",
  "Planned",
  "In progress",
  "Implemented",
  "Verified",
  "Closed",
] as const;
export const CorrectiveAction = z
  .object({
    ...scoped,
    ...evidence,
    source: z.enum(["hazards", "fmea", "failures", "incidents", "inspections"]),
    sourceId: id,
    itemId: id.optional(),
    action: text,
    type: assignment.type,
    priority: assignment.priority,
    date: historical,
    completion: historical.optional(),
    status: z.enum(statuses),
  })
  .refine(
    (a) =>
      a.due >= a.date &&
      (!a.completion || a.completion >= a.date) &&
      (["Implemented", "Verified", "Closed"].includes(a.status)
        ? !!a.completion && !!a.evidence
        : !a.completion) &&
      (!["Verified", "Closed"].includes(a.status) || !!a.verification),
    "Check deadline and completion dates. Implementation needs completion and evidence. Verification or closure requires effectiveness review.",
  );
export const EnergyRecord = z.object({
  ...record,
  month: z.enum(months),
  hours: quantity.max(744),
  factor: load,
  inputKW: quantity.positive().max(1e9).optional(),
  tariff: quantity.max(1000).optional(),
  source: text.optional(),
  assumptions: text.optional(),
  origin,
});
export const Plan = z.object({
  power: quantity.positive().max(1e9),
  load,
  hours: quantity.max(8760),
  nextPower: quantity.positive().max(1e9),
  nextHours: quantity.max(8760),
  tariff: quantity.max(1000),
  factor: quantity.max(1000),
  extra: quantity.max(1e15),
  other: quantity.max(1e15),
  description: text,
  assumptions: text,
  status: z.enum(["Proposed", "Implemented", "Verified"]),
});
export const EfficiencyScenario = z.object({
  ...record,
  improvedLoad: load,
  investmentEUR: quantity.max(1e15),
  plan: Plan.optional(),
});
const list = <T extends z.ZodType<{ id: string }>>(schema: T) =>
  z
    .array(schema)
    .refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length);
function uniqueLinks(ids: (string | undefined)[]) {
  const links = ids.filter(Boolean);
  return new Set(links).size === links.length;
}
function validExposure(
  assets: Asset[],
  logs: EnergyRecord[],
  orders: WorkOrder[],
  includeUnlogged = true,
) {
  // A missing operating log makes uptime unknown. Stops still need to fit.
  const periods: { assetId: string; month: string; hours: number }[] = [
    ...logs,
  ];
  for (const order of includeUnlogged ? orders : []) {
    const month = order.start?.slice(0, 7);
    if (
      month &&
      !periods.some((p) => p.assetId === order.assetId && p.month === month)
    )
      periods.push({ assetId: order.assetId, month, hours: 0 });
  }
  return periods.every((e) => {
    const a = assets.find((a) => a.id === e.assetId);
    if (!a) return false;
    const start = Math.max(
      Date.parse(a.installed),
      Date.parse(e.month + "-01"),
    );
    const end = new Date(e.month + "-01");
    end.setUTCMonth(end.getUTCMonth() + 1);
    const down = orders
      .filter((o) => o.assetId === e.assetId && o.start?.startsWith(e.month))
      .reduce((n, o) => n + o.downtimeH, 0);
    return (
      start < end.getTime() &&
      e.hours + down <= (end.getTime() - start) / 3600000
    );
  });
}
export const sources = [
  "measurements",
  "failures",
  "orders",
  "tasks",
  "fmea",
  "hazards",
  "risks",
  "controls",
  "incidents",
  "inspections",
  "actions",
  "energy",
  "scenarios",
] as const;
export const criteria = [
  "Safety urgency",
  "Reliability impact",
  "Energy potential",
  "Financial benefit",
  "Feasibility",
] as const;
export const ratingsSchema = z
  .array(z.number().int().min(0).max(4).nullable())
  .length(criteria.length);
export const weightsSchema = z
  .array(quantity.max(100))
  .length(criteria.length)
  .refine((w) => w.some(Boolean), "At least one positive weight required");
export const forecastFields = {
  events: "Failures",
  repairs: "Completed corrective repairs",
  active: "Active repair (h)",
  down: "Total downtime (h)",
  amount: "Maintenance (EUR)",
  vibration: "Mean vibration (mm/s)",
};
export const Forecast = z
  .object({
    period: z.number().int().positive().max(12),
    hours: quantity.positive().max(8760),
    events: quantity.int(),
    repairs: quantity.int(),
    active: quantity,
    down: quantity,
    amount: quantity,
    vibration: quantity,
  })
  .refine(
    (v) =>
      v.active <= v.down &&
      (v.repairs > 0 || v.active === 0) &&
      v.hours + v.down <= 8760,
    "Check repair count, durations and calendar capacity",
  );
export type Forecast = z.infer<typeof Forecast>;
export const Intervention = z
  .object({
    id,
    problem: text,
    evidence: text,
    action: text,
    domains: text,
    assumptions: text,
    cost: quantity.nullable(),
    maintenance: text,
    reliability: text,
    safety: text,
    energy: text,
    environment: text,
    status: z.enum(["Proposed", "Implemented"]),
    verification: z.string(),
    actionId: id.optional(),
    scenarioId: id.optional(),
    forecast: Forecast.optional(),
    ratings: ratingsSchema,
  })
  .refine(
    (p) => p.status === "Implemented" || !p.verification,
    "Implement before documenting verification",
  );
export const Investigation = z
  .object({
    ...record,
    title: text,
    problem: text,
    period: z.enum(["3", "6", "12"]),
    evidence: z.array(text),
    findings: text,
    causes: text,
    weights: weightsSchema.optional(),
    proposals: list(Intervention),
    selected: id.optional(),
    justification: z.string(),
    assumptions: text,
    limitations: text,
    conclusion: z.string(),
    status: z.enum(["Open", "Review", "Closed"]),
    created: z.iso.datetime(),
    modified: z.iso.datetime(),
  })
  .refine(
    (i) =>
      i.modified >= i.created &&
      (!i.selected || i.proposals.some((p) => p.id === i.selected)) &&
      (!i.selected || i.justification.trim()) &&
      (i.status !== "Closed" || i.conclusion.trim()),
    "Check dates, justify selections and provide a closing conclusion",
  );
export type Investigation = z.infer<typeof Investigation>;
export type Intervention = z.infer<typeof Intervention>;
const records = z
  .object({
    facilities: list(Facility),
    assets: list(Asset),
    measurements: list(EquipmentMeasurement),
    tasks: list(MaintenanceTask),
    orders: list(WorkOrder),
    failures: list(FailureRecord),
    fmea: list(FMEARecord),
    hazards: list(Hazard),
    risks: list(RiskAssessment),
    controls: list(ControlMeasure),
    incidents: list(Incident),
    inspections: list(SafetyInspection),
    actions: list(CorrectiveAction),
    energy: list(EnergyRecord),
    scenarios: list(EfficiencyScenario),
    investigations: list(Investigation).default([]),
  })
  .refine(
    ({ facilities, assets, ...tables }) =>
      facilities.length === 4 &&
      assets.every((a) => facilities.some((f) => f.id === a.facilityId)) &&
      new Set(tables.energy.map((e) => JSON.stringify([e.assetId, e.month])))
        .size === tables.energy.length &&
      new Set(
        tables.measurements.map((e) =>
          JSON.stringify([e.assetId, e.timestamp]),
        ),
      ).size === tables.measurements.length &&
      uniqueLinks(tables.failures.map((f) => f.orderId)) &&
      uniqueLinks(tables.tasks.map((t) => t.previousId)) &&
      tables.tasks.every(
        (t) =>
          !t.previousId ||
          tables.tasks.some(
            (p) =>
              p.id === t.previousId &&
              p.completed &&
              p.assetId === t.assetId &&
              p.due < t.due,
          ),
      ) &&
      tables.orders.every(
        (o) =>
          !o.taskId ||
          tables.tasks.some(
            (t) =>
              t.id === o.taskId && t.assetId === o.assetId && t.type === o.type,
          ),
      ) &&
      Object.values(tables).every((rows) =>
        rows.every(
          (row) =>
            (!row.assetId ||
              assets.some(
                (a) =>
                  a.id === row.assetId &&
                  a.installed <=
                    ("timestamp" in row
                      ? row.timestamp.slice(0, 10)
                      : "date" in row
                        ? row.date
                        : "month" in row
                          ? row.month + "-31"
                          : asOf),
              )) &&
            (!("hazardId" in row) ||
              tables.hazards.some(
                (h) => h.id === row.hazardId && h.assetId === row.assetId,
              )),
        ),
      ) &&
      tables.failures.every(
        (f) =>
          !f.orderId ||
          tables.orders.some(
            (o) =>
              o.id === f.orderId &&
              o.assetId === f.assetId &&
              o.date >= f.date &&
              o.type === "Corrective",
          ),
      ),
    "Check equipment, installation dates, unique observations and linked records",
  )
  .refine(
    (d) =>
      d.hazards.every((h) => {
        const controls = d.controls.filter((c) => c.hazardId === h.id);
        return (
          d.facilities.some((f) => f.id === h.facilityId) &&
          d.risks.filter((r) => r.hazardId === h.id).length === 1 &&
          controls.some((c) => c.stage === "Existing") &&
          (h.status !== "Verified" ||
            controls.every((c) => c.status === "Verified"))
        );
      }),
    "Each hazard needs a facility, assessment and existing control. Verify all controls before accepting residual scores.",
  )
  .refine(
    (d) =>
      d.fmea.every(
        (f) =>
          d.actions.filter((a) => a.source === "fmea" && a.sourceId === f.id)
            .length === 1,
      ) &&
      d.actions.every((a) => {
        const parent = d[a.source].find((r) => r.id === a.sourceId);
        if (
          !parent ||
          parent.assetId !== a.assetId ||
          ("date" in parent && parent.date > a.date)
        )
          return false;
        if ("items" in parent)
          return parent.items.some(
            (i) => i.id === a.itemId && i.result === "Non-compliant",
          );
        if ("whys" in parent)
          return parent.whys.some((w) => w.id === a.itemId && w.cause);
        return !a.itemId;
      }) &&
      uniqueLinks(
        d.actions.map((a) =>
          a.itemId
            ? JSON.stringify([a.source, a.sourceId, a.itemId, a.type])
            : undefined,
        ),
      ),
    "Check action source, date and equipment. Keep linked findings and causes. Only one action per type per finding.",
  )
  .refine(
    (d) =>
      d.investigations.every((i) => {
        const keys = new Set(
          sources.flatMap((k) =>
            d[k]
              .filter((r) => r.assetId === i.assetId)
              .map((r) => k + "/" + r.id),
          ),
        );
        return (
          i.evidence.every((key) => keys.has(key)) &&
          i.proposals.every(
            (p) =>
              keys.has(p.evidence) &&
              (!p.actionId || keys.has("actions/" + p.actionId)) &&
              (!p.scenarioId || keys.has("scenarios/" + p.scenarioId)),
          )
        );
      }),
    "Keep linked Studio evidence on the same asset. Edit the investigation before removing records.",
  );
const capacityError = "Operating hours plus downtime exceed calendar capacity";
// Read earlier v4 saves without discarding them when a new validation rule fails.
export const StoredDataset = records.refine(
  (d) => validExposure(d.assets, d.energy, d.orders, false),
  capacityError,
);
export const Dataset = records
  .refine((d) => validExposure(d.assets, d.energy, d.orders), capacityError)
  .refine(
    (d) =>
      new Set(
        d.measurements.map((m) =>
          JSON.stringify([m.assetId, Date.parse(m.timestamp)]),
        ),
      ).size === d.measurements.length,
    "Duplicate observation instant on the same equipment",
  )
  .refine(
    (d) => d.assets.every((a) => a.ratedKW <= 1e9),
    "Electrical rating exceeds the operating duty input limit",
  );
export type Dataset = z.infer<typeof Dataset>;
export type ApplicationSettings = z.infer<typeof ApplicationSettings>;
export type Asset = z.infer<typeof Asset>;
export type Facility = z.infer<typeof Facility>;
export type EquipmentMeasurement = z.infer<typeof EquipmentMeasurement>;
export type MaintenanceTask = z.infer<typeof MaintenanceTask>;
export type WorkOrder = z.infer<typeof WorkOrder>;
export type FailureRecord = z.infer<typeof FailureRecord>;
export type FMEARecord = z.infer<typeof FMEARecord>;
export type Hazard = z.infer<typeof Hazard>;
export type RiskAssessment = z.infer<typeof RiskAssessment>;
export type ControlMeasure = z.infer<typeof ControlMeasure>;
export type Incident = z.infer<typeof Incident>;
export type SafetyInspection = z.infer<typeof SafetyInspection>;
export type CorrectiveAction = z.infer<typeof CorrectiveAction>;
export type EnergyRecord = z.infer<typeof EnergyRecord>;
export type EfficiencyScenario = z.infer<typeof EfficiencyScenario>;
