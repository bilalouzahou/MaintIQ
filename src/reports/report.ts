import { asOf } from "../app/config";
import { specs, type Dataset, type ApplicationSettings } from "../models";
import { investigate, type Analysis } from "../engineering/studio";
import { pareto } from "../engineering/reliability";
import { priority, score } from "../engineering/safety";
import { estimate } from "../engineering/sustainability";
import { investigationSections } from "./investigation";

export const types = {
  summary: "Engineering summary",
  asset: "Asset technical assessment",
  reliability: "Reliability and maintenance report",
  safety: "Safety and risk assessment",
  energy: "Energy efficiency assessment",
  integrated: "Integrated engineering investigation",
};
export type Kind = keyof typeof types;
export type Cell = string | number | null | undefined;
export type Section = {
  heading: string;
  headers: string[];
  rows: Cell[][];
  note?: string;
};
export type Config = {
  kind: Kind;
  asset: string;
  period: 3 | 6 | 12;
  title?: string;
  author?: string;
  file?: string;
};
type AddTable = (
  heading: string,
  headers: string[],
  rows: Cell[][],
  note?: string,
) => void;
export function report(d: Dataset, s: ApplicationSettings, c: Config) {
  const a = d.assets.find((row) => row.id === c.asset);
  if (!a) throw Error("Select a registered asset.");
  const x = investigate(d, s, a, c.period);

  const all = c.kind === "integrated",
    technical = c.kind === "summary" || all || c.kind === "asset";
  const reliability = technical || c.kind === "reliability",
    safety = technical || c.kind === "safety",
    energy = technical || c.kind === "energy";
  const sections: Section[] = [];
  function table(
    heading: string,
    headers: string[],
    rows: Cell[][],
    note?: string,
  ) {
    sections.push({ heading, headers, rows, note });
  }
  const file = d.investigations.find(
    (i) => i.id === c.file && i.assetId === a.id,
  );
  if (all && c.file && !file)
    throw Error("Select an investigation for this asset.");
  const study = all ? investigationSections(x, file) : null;
  const findings = x.findings.filter(
    (f) =>
      f.domain === "Safety" ||
      technical ||
      (reliability
        ? f.domain === "Reliability"
        : energy && f.domain === "Energy"),
  );
  const count = (n: number, label: string) =>
    n + " " + label + (n === 1 ? "" : "s");
  const summary = [
    a.condition +
      " condition · " +
      a.status +
      " · " +
      count(findings.length, "finding") +
      " in scope.",
    reliability &&
      count(x.report.failures.length, "recorded failure") +
        " and " +
        count(x.report.orders.length, "started work order") +
        ".",
    safety && count(x.risks.length, "registered hazard") + ".",
    energy &&
      x.count +
        " of " +
        x.period.length +
        " monthly electricity logs available.",
    x.safety.length
      ? "Separate safety review required. Intervention scores are suspended."
      : "Review safety independently before acting.",
    study?.problem,
  ]
    .filter(Boolean)
    .join(" ");
  if (c.kind === "summary") {
    const r = x.report;
    table(
      "Operating performance",
      ["Operating time (h)", "Failures", "Downtime (h)", "Maintenance (EUR)"],
      [[r.hours, r.failures.length, r.downtime, r.costEUR]],
    );
    table(
      "Reliability",
      [
        "MTBF (h)",
        "MTTR (h)",
        "Observed availability (%)",
        "Inherent availability (%)",
      ],
      [[r.mtbf, r.mttr, r.availability, r.inherent]],
      "Observed availability includes recorded stops. Inherent availability uses mean operating and active repair times.",
    );
    table(
      "Estimated electricity",
      ["Rated power (kW)", "Logs", "Consumption (kWh)", "Cost (EUR)"],
      [[a.ratedKW, x.count, x.energy?.kWh, x.energy?.eur]],
      "Recorded months only. Energy equals input power × load fraction × operating hours.",
    );
    table(
      "Failure modes",
      ["Mode", "Severity", "Initial RPN", "Reassessed RPN", "Action status"],
      x.modes.map(({ f, action }) => [
        f.mode,
        f.severity,
        priority(f),
        priority(f.revised),
        action.status,
      ]),
      "Review severity 9–10 first. Retain initial priority until verification or closure.",
    );
    table(
      "Occupational hazards",
      ["Hazard", "Initial risk", "Active risk", "Status"],
      x.risks.map(({ h, r, active }) => [
        h.description,
        score(r),
        active,
        h.status,
      ]),
      "Likelihood × severity. Hazard scores and RPN use different scales.",
    );
    const ranked = [
      ...x.safety,
      ...findings.filter((f) => !x.safety.includes(f)),
    ];
    table(
      "Review priorities",
      ["Priority", "Finding", "Recommendation"],
      ranked.slice(0, 4).map((f) => [f.level, f.title, f.suggestion]),
      ranked.length > 4
        ? "Showing four of " +
            ranked.length +
            " findings. See the integrated report for all findings."
        : undefined,
    );
  } else {
    table(
      "Equipment profile",
      ["Property", "Value"],
      [
        [
          "Facility and location",
          d.facilities.find((f) => f.id === a.facilityId)?.name +
            " · " +
            a.location,
        ],
        [
          "Category and model",
          [a.category, a.manufacturer, a.model].join(" · "),
        ],
        ["Installed", a.installed],
        ["Criticality", a.criticality],
        ["Electrical rating (kW)", a.ratedKW],
        ...specs[a.category].map((name, i) => [name, a.values[i]]),
      ],
    );
    if (technical)
      table(
        "Simulated measurements",
        [
          "UTC",
          "Vibration (mm/s)",
          "Temp. (°C)",
          "Pressure (bar)",
          "Input (kW)",
        ],
        d.measurements
          .filter(
            (m) =>
              m.assetId === a.id && x.period.includes(m.timestamp.slice(0, 7)),
          )
          .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
          .map((m) => [
            m.timestamp,
            m.vibrationMmS,
            m.temperatureC,
            m.pressureBar,
            m.powerKW,
          ]),
      );
    if (reliability) reliabilityTables(table, d, x);
    if (safety) safetyTables(table, x);
    if (safety || reliability)
      table(
        "Action register at review",
        ["ID and source", "Action", "Owner", "Due", "Status and review"],
        x.actions
          .filter((t) => safety || ["fmea", "failures"].includes(t.source))
          .map((t) => [
            t.id + " · " + t.sourceId,
            t.action,
            t.owner,
            t.due,
            [t.status, t.evidence, t.verification].filter(Boolean).join(" · "),
          ]),
      );
    if (energy) energyTables(table, d, s, x);
    table(
      "Findings and recommendations",
      ["Priority", "Finding", "Evidence", "Recommendation"],
      findings.map((f) => [f.level, f.title, f.refs.join(", "), f.suggestion]),
    );
    if (study) sections.push(...study.sections);
  }
  return {
    title: c.title?.trim() || types[c.kind],
    type: types[c.kind],
    author: c.author?.trim(),
    app: s.name,
    asset: a.id,
    name: a.name,
    period: x.period[0] + " to " + x.period.at(-1),
    asOf,
    summary,
    sections,
    conclusion:
      study?.conclusion ||
      (findings.length
        ? "Review " +
          (x.safety[0] ?? findings[0]).title.toLowerCase() +
          " first. Verify the supporting records and document follow-up."
        : "No applicable rule triggered. Confirm record completeness before drawing conclusions."),
    limitations: [
      "Simulated portfolio data. Missing values appear as dashes. Shared equipment and timing do not establish causation or certify safety. Registers and latest alerts use the review date.",
      energy && c.kind !== "summary"
        ? "Annual scenarios assume equivalent useful output, pressure and quality. Verify delivery independently. Savings are estimates and alternatives cannot be added."
        : "",
      study?.limits,
    ]
      .filter(Boolean)
      .join(" "),
  };
}

function reliabilityTables(table: AddTable, d: Dataset, x: Analysis) {
  const r = x.report;
  table(
    "Reliability indicators",
    ["Indicator", "Result"],
    [
      ["Operating exposure (h)", r.hours],
      ["Failures", r.failures.length],
      ["Completed corrective repairs", r.repairs],
      ["Active repair (h)", r.active],
      ["Downtime (h)", r.downtime],
      ["MTBF (h)", r.mtbf],
      ["MTTR (h)", r.mttr],
      ["Observed availability (%)", r.availability],
      ["Estimated inherent availability (%)", r.inherent],
      ["Maintenance cost (EUR)", r.costEUR],
    ],
    "Exposure uses complete monthly logs. Work is allocated by start month. Observed availability includes all recorded stops. Inherent availability uses MTBF and MTTR.",
  );
  table(
    "Failure causes",
    [
      "Cause",
      "Events",
      "Cumulative (%)",
      "Linked downtime (h)",
      "Linked cost (EUR)",
    ],
    pareto(d, r.failures, "count").map((g) => [
      g.cause,
      g.count,
      g.cumulative,
      g.downtimeH,
      g.costEUR,
    ]),
    "By failure date. Linked work may fall outside the period.",
  );
  table(
    "Maintenance history",
    ["Order", "Start", "Work and resolution", "Status", "Stop (h)", "EUR"],
    r.orders.map((o) => [
      o.id,
      o.start,
      [o.type, o.problem, o.notes].filter(Boolean).join(" · "),
      o.status,
      o.downtimeH,
      o.costEUR,
    ]),
  );
  table(
    "Maintenance schedule at review",
    ["Task", "Scope", "Due", "Owner", "State"],
    x.tasks.map((t) => [
      t.id,
      t.task,
      t.due,
      t.technician,
      t.completed ? "Complete" : "Open",
    ]),
  );
  table(
    "FMEA at review",
    [
      "Mode and cause",
      "System effect",
      "Severity",
      "Initial RPN",
      "Revised RPN",
      "Action and status",
    ],
    x.modes.map(({ f, action }) => [
      f.id + " · " + f.mode + " · " + f.cause,
      f.system,
      f.severity,
      priority(f),
      priority(f.revised),
      action.action + " · " + action.status,
    ]),
    "Use initial priority until verification or closure. Review severe effects independently of RPN.",
  );
}
function safetyTables(table: AddTable, x: Analysis) {
  table(
    "Hazard register at review",
    ["Exposure and consequences", "Initial", "Residual", "Active", "Review"],
    x.risks.map(({ h, r, active, residual }) => [
      [h.id, h.description, h.scenario, h.personnel, h.consequences].join(
        " · ",
      ),
      score(r),
      residual,
      active,
      h.status + " · " + r.justification,
    ]),
    "Likelihood × severity on 1–5 scales. Residual scores remain provisional until verification. Ordinal differences cannot quantify accident probability.",
  );
  table(
    "Hierarchy of controls",
    ["Hazard", "Stage", "Level", "Measure", "Status and verification"],
    x.risks.flatMap(({ controls }) =>
      controls.map((c) => [
        c.hazardId,
        c.stage,
        c.level,
        c.control,
        [c.status, c.evidence, c.verification].filter(Boolean).join(" · "),
      ]),
    ),
  );
  table(
    "Incident register at review",
    ["Record", "Date", "Classification", "Description", "Status"],
    x.incidents.map((i) => [
      i.id,
      i.date,
      i.nearMiss ? "Near miss" : "Incident",
      i.description,
      i.status,
    ]),
  );
  table(
    "Inspection findings at review",
    ["Inspection", "Date", "Check", "Result"],
    x.inspections.flatMap((i) =>
      i.items.map((t) => [i.id, i.date, t.label, t.result]),
    ),
  );
}
function energyTables(
  table: AddTable,
  d: Dataset,
  s: ApplicationSettings,
  x: Analysis,
) {
  const { a, energy: e } = x;
  table(
    "Estimated electricity",
    ["Months logged", "Energy (kWh)", "Cost (EUR)", "Emissions (kg CO₂e)"],
    [[x.count, e?.kWh, e?.eur, e?.kg]],
    "Recorded months only. Grid factor " +
      s.factor +
      " kg CO₂e/kWh · " +
      [s.source, s.region, s.year, s.basis].join(" · "),
  );
  table(
    "Monthly operating duty",
    [
      "Month",
      "Input (kW)",
      "Load fraction",
      "Hours",
      "EUR/kWh",
      "kWh",
      "EUR",
      "kg CO₂e",
    ],
    d.energy
      .filter((t) => t.assetId === a.id && x.period.includes(t.month))
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((t) => {
        const m = estimate(t, a, s);
        return [
          m.month,
          m.power,
          m.factor,
          m.hours,
          m.tariff,
          m.kWh,
          m.eur,
          m.kg,
        ];
      }),
  );
  if (!x.plans.length) table("Annual alternatives", ["Scenario"], []);
  for (const { p, result: v } of x.plans) {
    table(
      p.id + " · " + p.description + " · " + p.status,
      ["Annual duty", "kW", "Load fraction", "Hours", "kWh", "EUR", "kg CO₂e"],
      [
        ["Baseline", p.power, p.load, p.hours, v?.base, v?.baseCost, v?.baseKg],
        [
          "Alternative",
          p.nextPower,
          p.improvedLoad,
          p.nextHours,
          v?.next,
          v?.nextCost,
          v?.nextKg,
        ],
      ],
      p.assumptions +
        " · " +
        p.tariff +
        " EUR/kWh · " +
        p.factor +
        " kg CO₂e/kWh",
    );
    table(
      p.id + " · Estimated returns",
      ["Indicator", "Result"],
      [
        ["Investment (EUR)", p.investmentEUR],
        ["Electricity savings (kWh/year)", v?.delta],
        ["Avoided emissions (kg CO₂e/year)", v?.avoided],
        ["Electricity savings (EUR/year)", v?.electric],
        ["Other savings (EUR/year)", p.other],
        ["Additional costs (EUR/year)", p.extra],
        ["Net savings (EUR/year)", v?.net],
        ["Simple payback (years)", v?.years],
      ],
      v
        ? "Payback requires positive annual net savings and excludes discounting."
        : "Check annual coverage and positive duty inputs.",
    );
  }
}
