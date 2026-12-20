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
export const FMEARecord = z.object({
  ...record,
  mode: text,
  severity: fmeaScale,
  occurrence: fmeaScale,
  detection: fmeaScale,
});
export const Hazard = z.object({ ...record, description: text });
export const RiskAssessment = z.object({
  ...record,
  hazardId: id,
  likelihood: riskScale,
  severity: riskScale,
});
export const ControlMeasure = z.object({
  ...record,
  hazardId: id,
  control: text,
});
export const Incident = z.object({
  ...event,
  hazardId: id,
  nearMiss: z.boolean(),
  open: z.boolean(),
});
export const SafetyInspection = z.object({ ...event, passed: z.boolean() });
export const CorrectiveAction = z.object({
  ...record,
  hazardId: id,
  action: text,
  due: date,
  completed: z.boolean(),
});
export const EnergyRecord = z.object({
  ...record,
  month: z.enum(months),
  hours: quantity.max(744),
  factor: load,
  origin,
});
export const EfficiencyScenario = z.object({
  ...record,
  improvedLoad: load,
  investmentEUR: quantity,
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
) {
  return logs.every((e) => {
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
    return e.hours + down <= (end.getTime() - start) / 3600000;
  });
}
export const Dataset = z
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
            ) &&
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
    (d) => validExposure(d.assets, d.energy, d.orders),
    "Operating hours plus downtime exceed calendar capacity",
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
