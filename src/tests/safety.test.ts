import { expect, test, vi } from "vitest";
import { seed } from "../data/demo";
import {
  Dataset,
  CorrectiveAction,
  ControlMeasure,
  FMEARecord,
  RiskAssessment,
  type SafetyInspection,
} from "../models";
import { asOf, defaults } from "../app/config";
import {
  activeRisk,
  compliance,
  late,
  overview,
  priority,
  recommendation,
  score,
  verified,
} from "../engineering/safety";
import { summarize } from "../modules/dashboard/summary";
const scope = { facility: "", category: "", period: 12 };
const data = seed();
test("lathe and pump retain baseline severity and use verified reassessment", () => {
  for (const [i, after] of [
    [5, 5],
    [0, 10],
  ]) {
    const r = data.risks[i];
    expect(score(r)).toBe(20);
    expect(r.residual.severity).toBe(5);
    expect(activeRisk(data, r)).toBe(after);
    expect(data.inspections[i].assetId).toBe(r.assetId);
    expect(compliance(data.inspections[i].items).percent).toBe(100);
  }
  const f = data.fmea[0];
  expect([priority(f), priority(f.revised)]).toEqual([315, 135]);
  expect(recommendation(data, f).evidence).toBe(data.orders[21].id);
});
test("projections cannot suppress operational alerts before review", () => {
  const d = seed(),
    a = recommendation(d, d.fmea[0]);
  const before = summarize(d, defaults, scope);
  a.status = "Implemented";
  d.hazards[5].status = "Under review";
  const after = summarize(Dataset.parse(d), defaults, scope);
  expect(after.alerts.length).toBe(before.alerts.length + 2);
  expect(after.pending).toBe(before.pending);
  expect(verified(a)).toBe(false);
  expect(overview(d, [2, 3, 4], "LAT-001").remaining).toBe(1);
  expect(overview(d, defaults.risk, "LAT-001").remaining).toBe(0);
});
test("compliance excludes unassessed and N/A and pools by applicable item", () => {
  const items = (results: SafetyInspection["items"][number]["result"][]) =>
    results.map((result, i) => ({ id: String(i), label: "Test", result }));
  const skipped = items(["Not applicable", "Not assessed"]);
  expect(compliance([]).completion).toBeNull();
  expect(compliance(skipped).percent).toBeNull();
  expect(
    compliance([...skipped, ...items(["Compliant", "Non-compliant"])]),
  ).toMatchObject({
    percent: 50,
    completion: 75,
    complete: false,
    assessed: 2,
  });
  expect(compliance(items(["Not applicable"]))).toMatchObject({
    complete: true,
    percent: null,
  });
});
test("implementation, verification and reference date have distinct rules", () => {
  const a = data.actions[0];
  expect(late({ ...a, status: "Open", completion: undefined, due: asOf })).toBe(
    false,
  );
  expect(
    late({ ...a, status: "Open", completion: undefined, due: "2025-12-30" }),
  ).toBe(true);
  expect(late(a)).toBe(false);
  for (const change of [
    { verification: "" },
    { completion: undefined },
    { evidence: " " },
    { completion: "2026-01-01" },
    { due: "2024-12-30" },
  ])
    expect(CorrectiveAction.safeParse({ ...a, ...change }).success).toBe(false);
  expect(
    ControlMeasure.safeParse({ ...data.controls[0], status: "Proposed" })
      .success,
  ).toBe(false);
});
test.each([0, 1.5, 11])("invalid revised ratings reject %s", (severity) => {
  const f = data.fmea[0],
    r = data.risks[0];
  expect(
    FMEARecord.safeParse({ ...f, revised: { ...f.revised, severity } }).success,
  ).toBe(false);
  expect(
    RiskAssessment.safeParse({ ...r, residual: { ...r.residual, severity } })
      .success,
  ).toBe(false);
});
test("one action per type per failed check, linked to the correct asset", () => {
  const d = seed(),
    i = d.inspections[3],
    item = compliance(i.items).failed[0];
  const action: CorrectiveAction = {
    ...d.actions[4],
    id: "test",
    source: "inspections",
    sourceId: i.id,
    itemId: item.id,
    assetId: i.assetId,
    date: asOf,
    due: asOf,
  };
  d.actions.push(action);
  expect(Dataset.safeParse(d).success).toBe(true);
  d.actions.push({ ...action, id: "duplicate" });
  expect(Dataset.safeParse(d).success).toBe(false);
  d.actions.pop();
  item.result = "Compliant";
  expect(Dataset.safeParse(d).success).toBe(false);
  item.result = "Non-compliant";
  action.assetId = "LAT-001";
  expect(Dataset.safeParse(d).success).toBe(false);
});
test("incident causes and failures must resolve", () => {
  const d = seed(),
    i = d.incidents[0];
  d.actions.push(
    {
      ...d.actions[0],
      id: "cause",
      source: "incidents",
      sourceId: i.id,
      itemId: i.whys[0].id,
      date: i.date,
    },
    {
      ...d.actions[0],
      id: "fault",
      source: "failures",
      sourceId: "FL-0",
      date: "2025-01-10",
    },
  );
  expect(Dataset.safeParse(d).success).toBe(true);
  i.whys[0].cause = "";
  expect(Dataset.safeParse(d).success).toBe(false);
});
test("facility risks contribute only within scope", () => {
  const d = seed();
  for (const r of [
    d.hazards[0],
    d.risks[0],
    d.controls[0],
    d.controls[1],
    d.actions[0],
  ])
    r.assetId = "";
  d.hazards[0].status = "Under review";
  const s = summarize(Dataset.parse(d), defaults, { ...scope, facility: "F0" });
  expect(s.severe.some((r) => !r.assetId)).toBe(true);
  expect(
    summarize(d, defaults, { ...scope, equipment: "PMP-001" }).risks,
  ).toHaveLength(0);
});
test("Phase 2 migration preserves edits and persists safety changes", async () => {
  let raw = JSON.stringify({
    version: 3,
    data: {
      ...data,
      hazards: [],
      tasks: data.tasks.map((t) => ({ ...t, task: "Edited" })),
    },
    settings: defaults,
  });
  vi.stubGlobal("localStorage", {
    getItem: () => raw,
    setItem: (_: string, next: string) => {
      raw = next;
    },
  });
  try {
    vi.resetModules();
    const store = await import("../store");
    const d = structuredClone(store.useStore.getState().data);
    expect(d.tasks[0].task).toBe("Edited");
    d.hazards[0].description = "Test update";
    store.commit(d);
    vi.resetModules();
    expect(
      (await import("../store")).useStore.getState().data.hazards[0]
        .description,
    ).toBe("Test update");
  } finally {
    vi.unstubAllGlobals();
    vi.resetModules();
  }
});
