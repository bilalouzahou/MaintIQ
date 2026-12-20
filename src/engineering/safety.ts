import type {
  Dataset,
  CorrectiveAction,
  FMEARecord,
  RiskAssessment,
  SafetyInspection,
} from "../models";
import { asOf } from "../app/config";
import { risk, rpn, classify } from "./index";
export function compliance(items: SafetyInspection["items"]) {
  const pass = items.filter((i) => i.result === "Compliant").length;
  const failed = items.filter((i) => i.result === "Non-compliant");
  const assessed = pass + failed.length;
  const done = items.filter((i) => i.result !== "Not assessed").length;
  return {
    failed,
    assessed,
    done,
    complete: !!items.length && done === items.length,
    percent: assessed ? (100 * pass) / assessed : null,
    completion: items.length ? (100 * done) / items.length : null,
  };
}
export const verified = (a: CorrectiveAction) =>
  a.status === "Verified" || a.status === "Closed";
export const late = (a: CorrectiveAction) => !a.completion && a.due < asOf;
export const recommendation = (d: Dataset, f: FMEARecord) =>
  d.actions.find((a) => a.source === "fmea" && a.sourceId === f.id)!;
export const priority = (f: FMEARecord["revised"]) =>
  rpn(f.severity, f.occurrence, f.detection)!;
export const score = (r: RiskAssessment["residual"]) =>
  risk(r.likelihood, r.severity)!;
export function activeRisk(d: Dataset, r: RiskAssessment) {
  return score(
    d.hazards.find((h) => h.id === r.hazardId)?.status === "Verified"
      ? r.residual
      : r,
  );
}
export function overview(d: Dataset, starts: number[], asset: string) {
  const matches = (r: { assetId: string }) => !asset || asset === r.assetId;
  const risks = d.risks.filter(matches),
    incidents = d.incidents.filter(matches),
    inspections = d.inspections.filter(matches);
  const initial = risks.map((r) => classify(score(r), starts)),
    residual = risks.map((r) => classify(score(r.residual), starts));
  const severe = (levels: string[]) =>
    levels.filter((l) => l === "High" || l === "Critical").length;
  return {
    initial,
    residual,
    hazards: risks.length,
    high: severe(initial),
    remaining: severe(residual),
    open: incidents.filter((i) => !i.nearMiss && i.status !== "Closed").length,
    near: incidents.filter((i) => i.nearMiss).length,
    overdue: d.actions.filter(matches).filter(late).length,
    completed: inspections.filter((i) => compliance(i.items).complete).length,
    ...compliance(inspections.flatMap((i) => i.items)),
  };
}
