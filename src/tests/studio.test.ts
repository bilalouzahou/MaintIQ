import { projection } from "../engineering/decision";
import { expect, test, vi } from "vitest";
import { seed } from "../data/demo";
import { defaults } from "../app/config";
import { Dataset, type Investigation } from "../models";
import { investigate, links } from "../engineering/studio";
import {
  annual,
  decision,
  equal,
  change,
  history,
  conclusion,
} from "../engineering/decision";
import { compare, resolve } from "../engineering/sustainability";
const analyze = (d: Dataset, id = "PMP-001") =>
  investigate(
    d,
    defaults,
    d.assets.find((a) => a.id === id)!,
  );
test("every finding cites existing same-asset records, stable IDs and rules", () => {
  const d = seed();
  for (const a of d.assets) {
    const x = analyze(d, a.id);
    const ids = x.findings.map((f) => f.id);
    expect(ids).toEqual(analyze(d, a.id).findings.map((f) => f.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of x.findings) {
      expect(f.rule).toBeTruthy();
      expect(f.refs.length).toBeGreaterThan(0);
      expect(
        f.refs.every((key) =>
          x.records.some((r) => r.id === key && r.record.assetId === f.assetId),
        ),
      ).toBe(true);
    }
  }
});
test("latest reading follows edited inclusive thresholds and missing samples", () => {
  const d = seed();
  const vibration = () =>
    analyze(d).findings.find((f) => f.title.includes("Vibration"));
  expect(vibration()).toBeUndefined();
  d.assets[0].limits.vibrationMmS = [1, 2];
  expect(vibration()?.level).toBe("Critical");
  d.measurements = [];
  expect(vibration()).toBeUndefined();
});
test("pump uses shared periods, changes with failures and rejects unequal or incomplete exposure", () => {
  const d = seed(),
    x = analyze(d);
  expect(history(x).find((r) => r.label === "MTBF")).toMatchObject({
    base: 900,
    next: 2700,
    delta: 1800,
    percent: 200,
    unit: "h",
  });
  expect(history(x).at(-1)?.delta).toBe(-5.5);
  expect(conclusion(x)).toContain("Lower");
  d.failures = d.failures.filter((f) => f.assetId !== x.a.id);
  expect(
    analyze(d).findings.some((f) => f.title === "Recurring failures"),
  ).toBe(false);
  expect(conclusion(analyze(d))).not.toContain("Lower");
  d.energy[0].hours--;
  expect(history(analyze(d))).toEqual([]);
  d.energy = [];
  expect(analyze(d).energy).toBeNull();
  expect(analyze(d).report.mtbf).toBeNull();
  expect(history(analyze(d))).toEqual([]);
});
test("compressor uses annual model and responds to power, cost and missing service", () => {
  const d = seed(),
    id = "CMP-001";
  const plan = () => analyze(d, id).plans[0];
  const row = d.scenarios.find((p) => p.assetId === id)!;
  const r = plan().result!;
  expect(r).toEqual(compare(resolve(d, defaults, row)));
  expect(annual(r)[2].unit).toBe("kg CO₂e/year");
  expect(annual(r)[2].delta).toBeCloseTo(-r.avoided);
  expect(r.years).toBeCloseTo(12000 / r.net);
  d.assets.find((a) => a.id === id)!.ratedKW *= 2;
  expect(plan().result!.delta).toBeCloseTo(2 * r.delta);
  row.improvedLoad = 1;
  expect(plan().result?.years).toBeNull();
  expect(conclusion(analyze(d, id))).toContain("No comparable");
  row.improvedLoad = 0;
  expect(plan().result).toBeNull();
  row.improvedLoad = 0.6;
  d.energy = d.energy.filter((e) => e.assetId !== id || e.month !== "2025-04");
  expect(plan().result).toBeNull();
  expect(analyze(d, id).findings.some((f) => f.domain === "Energy")).toBe(
    false,
  );
});
test("guarding responds to inspection and matrix changes without probability claims", () => {
  const d = seed(),
    lathe = () => analyze(d, "LAT-001");
  expect(lathe().risks[0].active).toBe(5);
  expect(conclusion(lathe())).toContain("lower");
  d.inspections.find((i) => i.id === "SI-5")!.items[0].result = "Non-compliant";
  expect(conclusion(lathe())).toContain("Review");
  expect(lathe().safety.some((f) => f.title === "Inspection follow-up")).toBe(
    true,
  );
  d.risks.find((r) => r.hazardId === "HZ-5")!.residual.likelihood = 4;
  expect(
    lathe().safety.some(
      (f) => f.title.includes("risk") && f.level === "Critical",
    ),
  ).toBe(true);
  expect(change("Risk", "points", 20, 5, false).percent).toBeNull();
  expect(change("Costs", "EUR", 0, 12).percent).toBeNull();
});
test("sensitivity, missing judgments, safety veto and invalid weights", () => {
  const v = [0, 1, 2, 3, 4];
  expect(decision(v, equal, false).score).toBe(50);
  expect(decision(v, [0, 0, 0, 0, 2], false).score).toBe(100);
  expect(decision(v, [0, 0, 0, 0, 2], true).score).toBeNull();
  expect(decision([null, 1, 2, 3, 4], equal, false).score).toBeNull();
  for (const w of [[0, 0, 0, 0, 0], [-1, 2, 3, 4, 5], [1], [1, 2, 3, 4, NaN]])
    expect(() => decision(v, w, false)).toThrow();
  expect(() => decision([1, 1, 1, 1, 5], equal, false)).toThrow();
});
const now = "2026-01-01T00:00:00.000Z";
const file: Investigation = {
  id: "INV",
  assetId: "CMP-001",
  title: "Demand",
  problem: "Excess input",
  period: "12",
  evidence: ["hazards/HZ-10"],
  findings: "Load",
  causes: "Leak?",
  assumptions: "Equal duty",
  limitations: "Synthetic",
  conclusion: "",
  status: "Open",
  created: now,
  modified: now,
  justification: "",
  proposals: [
    {
      id: "I",
      problem: "Leak",
      action: "Survey",
      domains: "Energy",
      assumptions: "Equal duty",
      cost: null,
      maintenance: "Survey",
      reliability: "Watch cycles",
      safety: "Pressure",
      energy: "Reduced input",
      environment: "Less electricity",
      status: "Proposed",
      verification: "",
      evidence: "hazards/HZ-10",
      scenarioId: "ES-10",
      actionId: "CA-10",
      ratings: equal,
    },
  ],
};
test("investigations reject cross-asset evidence, removed scenarios and dangling choices", () => {
  const d = seed();
  expect(
    Dataset.parse({ ...d, investigations: undefined }).investigations,
  ).toEqual([]);
  d.investigations = [file];
  expect(links(d, file.assetId).some((r) => r.id === file.evidence[0])).toBe(
    true,
  );
  expect(Dataset.safeParse(d).success).toBe(true);
  for (const patch of [
    { assetId: "LAT-001" },
    { selected: "absent", justification: "test" },
    { evidence: ["hazards/HZ-0"] },
    { status: "Closed" },
  ])
    expect(
      Dataset.safeParse({ ...d, investigations: [{ ...file, ...patch }] })
        .success,
    ).toBe(false);
  expect(Dataset.safeParse({ ...d, scenarios: [] }).success).toBe(false);
});
test("creation, selection and editing survive store reload", async () => {
  let raw = "";
  vi.stubGlobal("localStorage", {
    getItem: () => raw,
    setItem: (_: string, v: string) => {
      raw = v;
    },
  });
  try {
    vi.resetModules();
    const store = await import("../store");
    const d = seed();
    store.commit({ ...d, investigations: [file] });
    const edited = {
      ...file,
      title: "Revision",
      selected: "I",
      justification: "Inspect first",
      modified: "2026-01-02T00:00:00.000Z",
    };
    store.commit({ ...d, investigations: [edited] });
    vi.resetModules();
    expect(
      (await import("../store")).useStore.getState().data.investigations,
    ).toEqual([edited]);
  } finally {
    vi.unstubAllGlobals();
    vi.resetModules();
  }
});
test("explicit projections use matched exposure, reject impossible repairs and invalidate stale estimates", () => {
  const d = seed(),
    x = analyze(d);
  const target = {
    events: 2,
    repairs: 2,
    active: 6,
    down: 10,
    vibration: 2,
    amount: 350,
    hours: 5400,
    period: 12,
  };
  const rows = projection(x, target);
  expect(rows[1].next).toBe(2700);
  expect(rows[2].next).toBe(3);
  expect(rows[3].next).toBeCloseTo(540000 / 5410);
  expect(projection(x, { ...target, events: 0 })[1].next).toBeNull();
  for (const patch of [
    { active: 12 },
    { repairs: 0 },
    { down: 4000 },
    { period: 6 },
    { events: 1.5 },
  ])
    expect(projection(x, { ...target, ...patch })).toEqual([]);
  d.energy[0].hours--;
  expect(projection(analyze(d), target)).toEqual([]);
});
test("out-of-order intraday readings cite the actual latest measurement", () => {
  const d = seed();
  d.measurements.unshift({
    ...d.measurements[11],
    timestamp: "2025-12-05T18:00:00Z",
    id: "late",
    vibrationMmS: 12,
  });
  const f = analyze(d).findings.find((f) => f.title.includes("Vibration"));
  expect(f?.refs).toEqual(["measurements/late"]);
  expect(f?.rule).toContain("12 ≥");
});
test("integrated report preserves the selected proposal, justification and safety hold", async () => {
  const { report } = await import("../reports/report");
  const d = seed();
  d.investigations = [
    { ...file, selected: "I", justification: "Check before investment" },
  ];
  d.actions.find((a) => a.id === "CA-10")!.status = "Open";
  const doc = report(d, defaults, {
    asset: file.assetId,
    kind: "integrated",
    file: file.id,
    period: 6,
  });
  expect(
    doc.sections.find((t) => t.heading === "Engineering decision")!.rows[0],
  ).toEqual(["Survey", "Check before investment"]);
  expect(doc.sections.some((t) => t.note?.includes("window differs"))).toBe(
    true,
  );
  expect(
    doc.sections
      .find((t) => t.heading === "Intervention prioritization")!
      .rows[0].at(-1),
  ).toBe(
    decision(equal, equal, !!analyze(d, file.assetId).safety.length).score,
  );
});
