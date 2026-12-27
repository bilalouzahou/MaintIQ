import { test, expect } from "vitest";
import { defaults } from "../app/config";
import { seed } from "../data/demo";
import { Dataset } from "../models";
import { report, types, type Kind, type Config } from "../reports/report";
import { csv } from "../reports/export";
import { investigate } from "../engineering/studio";
const base: Config = { asset: "PMP-001", kind: "integrated", period: 12 };
test.each(Object.keys(types) as Kind[])(
  "%s has complete rectangular export tables across the register",
  (kind) => {
    const d = seed();
    for (const a of d.assets) {
      const doc = report(d, defaults, { ...base, kind, asset: a.id });
      expect(doc.title).toBe(types[kind]);
      expect(doc.summary).toContain(a.condition);
      for (const [i, section] of doc.sections.entries()) {
        expect(
          section.rows.every((row) => row.length === section.headers.length),
        ).toBe(true);
        expect(csv(doc, i)).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  },
);
test("pump scope changes observations, exposure and event cohorts together", () => {
  const d = seed();
  for (const period of [3, 6, 12] as const) {
    const doc = report(d, defaults, { ...base, period });
    const rows = (heading: string) =>
      doc.sections.find((t) => t.heading === heading)!.rows;
    expect(rows("Simulated measurements")).toHaveLength(period);
    expect(rows("Monthly operating duty")).toHaveLength(period);
    expect(rows("Reliability indicators")[0][1]).toBe(period * 450);
    expect(
      rows("Reliability indicators").find((r) => r[0] === "MTBF (h)")?.[1],
    ).toBe(period === 6 ? 2700 : 1350);
  }
});
test("partial coverage keeps missing ratios unavailable and preserves logged totals", () => {
  const d = seed();
  d.energy = d.energy.filter((e) => e.assetId !== base.asset);
  const doc = report(d, defaults, base);
  expect(
    doc.sections.find((t) => t.heading === "Estimated electricity")!.rows[0],
  ).toEqual([0, undefined, undefined, undefined]);
  expect(
    doc.sections.find((t) => t.heading === "Reliability indicators")!
      .rows[0][1],
  ).toBeNull();
  expect(
    doc.sections.find((t) => t.heading.includes("Estimated returns"))!
      .rows[1][1],
  ).toBeUndefined();
});
test("compressor reports track settings, logs and annual scenario calculations", () => {
  const d = seed();
  const a = d.assets.find((a) => a.id === "CMP-001")!;
  const settings = { ...defaults, factor: 0.6, tariff: 0.22 };
  d.energy.find((e) => e.assetId === a.id)!.hours--;
  const x = investigate(d, settings, a);
  const doc = report(d, settings, { ...base, kind: "energy", asset: a.id });
  expect(
    doc.sections.find((t) => t.heading === "Estimated electricity")!.rows[0],
  ).toEqual([12, x.energy!.kWh, x.energy!.eur, x.energy!.kg]);
  expect(
    doc.sections
      .find((t) => t.heading.includes("Estimated returns"))!
      .rows.at(-1)![1],
  ).toBeCloseTo(x.plans[0].result!.years!);
});
test("guarding report distinguishes proposed and verified residual ratings", () => {
  const d = seed();
  const scores = () =>
    report(d, defaults, { ...base, asset: "LAT-001", kind: "safety" })
      .sections.find((t) => t.heading.startsWith("Hazard"))!
      .rows[0].slice(1, 4);
  expect(scores()).toEqual([20, 5, 5]);
  d.hazards.find((h) => h.id === "HZ-5")!.status = "Under review";
  expect(scores()).toEqual([20, 5, 20]);
});
test("CSV preserves quotes, newlines and signed numbers while neutralizing spreadsheet formulas", () => {
  const doc = report(seed(), defaults, base);
  doc.sections[0].rows = [
    ['  =A1,"x"\ny', -1.5],
    ["@SUM", null],
  ];
  const raw = csv(doc, 0);
  expect(raw.startsWith("\uFEFF")).toBe(true);
  expect(raw).toContain(`"'  =A1,""x""\ny","-1.5"\r\n`);
  expect(raw).toContain(`"'@SUM",""`);
});
test("calendar capacity applies without logs and equivalent UTC timestamps collide", () => {
  const d = seed();
  d.energy = [];
  d.orders.find((o) => o.start)!.downtimeH = 745;
  expect(Dataset.safeParse(d).success).toBe(false);
  const copy = seed();
  const m = copy.measurements[0];
  copy.measurements.push({
    ...m,
    id: "duplicate",
    timestamp: m.timestamp.replace(/(\.\d+)?Z$/, ".0000Z"),
  });
  expect(Dataset.safeParse(copy).success).toBe(false);
});
test("unknown asset and mismatched investigation cannot produce a report", () => {
  expect(() => report(seed(), defaults, { ...base, asset: "absent" })).toThrow(
    /registered/,
  );
  expect(() => report(seed(), defaults, { ...base, file: "absent" })).toThrow(
    /investigation/,
  );
});

test("summary retains scoped values and separates RPN from hazard risk", () => {
  const d = seed();
  const doc = report(d, defaults, { ...base, kind: "summary", period: 6 });
  const rows = (heading: string) =>
    doc.sections.find((t) => t.heading === heading)!.rows;
  expect(rows("Reliability")[0][0]).toBe(2700);
  expect(rows("Estimated electricity")[0][1]).toBe(6);
  expect(rows("Failure modes").length).toBeGreaterThan(0);
  expect(rows("Occupational hazards").length).toBeGreaterThan(0);
  expect(rows("Review priorities").length).toBeLessThanOrEqual(4);
  expect(doc.limitations).toContain("Simulated");
  expect(doc.sections).toHaveLength(6);
});
