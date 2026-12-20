import { z } from "zod";
import { quantity, load, riskScale, fmeaScale } from "../engineering";
import { months } from "../app/config";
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
export const Asset = z.object({
  id,
  name: text,
  category: text,
  facilityId: id,
  ratedKW: quantity,
  status: z.enum(["Operational", "Maintenance", "Offline"]),
  condition: z.enum(["Normal", "Watch", "Critical"]),
});
const origin = z.enum(["Simulated", "Observed", "Estimated"]);
export const EquipmentMeasurement = z.object({
  ...record,
  timestamp: z.iso.datetime(),
  origin,
  vibrationMmS: quantity,
  temperatureC: z.number().min(-273.15),
});
export const MaintenanceTask = z.object({
  ...record,
  due: date,
  task: text,
  completed: z.boolean(),
});
export const WorkOrder = z
  .object({
    ...event,
    type: z.enum(["Preventive", "Corrective"]),
    downtimeH: quantity,
    repairH: quantity,
  })
  .refine((o) => o.repairH <= o.downtimeH);
export const FailureRecord = z.object({ ...event, orderId: id, cause: text });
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
      assets.length === 20 &&
      assets.every(
        (a) =>
          facilities.some((f) => f.id === a.facilityId) &&
          months.every(
            (m) =>
              tables.energy.filter((e) => e.month === m && e.assetId === a.id)
                .length === 1,
          ),
      ) &&
      Object.values(tables).every((rows) =>
        rows.every(
          (row) =>
            assets.some((a) => a.id === row.assetId) &&
            (!("hazardId" in row) ||
              tables.hazards.some(
                (h) => h.id === row.hazardId && h.assetId === row.assetId,
              )),
        ),
      ) &&
      tables.failures.every((f) =>
        tables.orders.some(
          (o) =>
            o.id === f.orderId &&
            o.assetId === f.assetId &&
            o.date === f.date &&
            o.type === "Corrective",
        ),
      ),
    "Inconsistent asset history",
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
