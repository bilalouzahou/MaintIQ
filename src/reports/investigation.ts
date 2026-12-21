import { criteria, type Dataset } from "../models";
import {
  studies,
  conclusion,
  decision,
  equal,
  history,
  projection,
} from "../engineering/decision";
import type { Analysis } from "../engineering/studio";
import type { Section } from "./report";

export function investigationSections(
  x: Analysis,
  file?: Dataset["investigations"][number],
) {
  const study = studies.find(
    (t) => t.id === x.a.id && t.category === x.a.category,
  );
  const sections: Section[] = [];
  function comparison(
    heading: string,
    changes: ReturnType<typeof history>,
    note: string,
  ) {
    sections.push({
      heading,
      headers: ["Indicator", "Unit", "Baseline", "Comparison"],
      rows: changes.map((t) => [t.label, t.unit, t.base, t.next]),
      note: changes.length
        ? note
        : "Unavailable. Check period, exposure and installation.",
    });
  }
  comparison(
    "Historical comparison · H1 to H2 2025",
    history(x),
    "Equal exposure with similar service and sampling assumed.",
  );
  if (!file) {
    if (study)
      sections.push({
        heading: "Case study proposal",
        headers: ["Method", "Proposed intervention", "Implications"],
        rows: [[study.method, study.action, study.impact]],
      });
    return {
      sections,
      problem: study?.problem ?? "Assess combined equipment concerns.",
      conclusion: study ? conclusion(x) : "",
      limits:
        "No saved investigation. Prioritization, selection and justification are unrecorded.",
    };
  }
  const weights = file.weights ?? equal;
  const hold = x.safety.length > 0;
  sections.push({
    heading: file.id + " · " + file.title + " · " + file.status,
    headers: ["Investigation", "Record"],
    rows: [
      ["Evidence", file.evidence.join(", ")],
      ["Authored findings", file.findings],
      ["Hypotheses", file.causes],
      ["Assumptions", file.assumptions],
      ["Limitations", file.limitations],
    ],
    note:
      "Authored for " +
      file.period +
      " months. " +
      (Number(file.period) !== x.period.length
        ? "Report window differs. Recheck conclusions and ratings."
        : "Verify authored notes against current records."),
  });
  sections.push({
    heading: "Intervention prioritization",
    headers: [
      "Option",
      "Proposal",
      "Evidence and assumptions",
      "Status and verification",
      "Ratings",
      "Score / 100",
    ],
    rows: file.proposals.map((p) => [
      p.id,
      p.action,
      [p.evidence, p.assumptions, p.actionId, p.scenarioId]
        .filter(Boolean)
        .join(" · "),
      [p.status, p.verification].filter(Boolean).join(" · "),
      p.ratings.map((n) => n ?? "—").join(" / "),
      decision(p.ratings, weights, hold).score,
    ]),
    note:
      criteria.join(" / ") +
      " · Weights " +
      weights.join(" / ") +
      ". " +
      (hold
        ? "Scores suspended for safety review."
        : "Subjective weighted ratings (0–4). Incomplete ratings suppress totals."),
  });
  for (const p of file.proposals) {
    const plan = x.plans.find((t) => t.p.id === p.scenarioId);
    sections.push({
      heading: p.id + " · Intervention implications",
      headers: ["Domain", "Assessment"],
      rows: [
        ["Maintenance", p.maintenance],
        ["Reliability", p.reliability],
        ["Safety", p.safety],
        ["Energy", p.energy],
        ["Environment", p.environment],
        ["Investment (EUR)", plan?.p.investmentEUR ?? p.cost],
        ["Estimated net savings (EUR/year)", plan?.result?.net],
        ["Simple payback (years)", plan?.result?.years],
      ],
    });
    if (p.forecast)
      comparison(
        p.id + " · Projected duty",
        projection(x, p.forecast),
        p.assumptions,
      );
  }
  sections.push({
    heading: "Engineering decision",
    headers: ["Selected intervention", "Justification"],
    rows: [
      [
        file.proposals.find((p) => p.id === file.selected)?.action ||
          "No selection",
        file.justification,
      ],
    ],
  });
  return {
    sections,
    problem: file.problem,
    conclusion: file.conclusion
      ? "Recorded conclusion · " + file.conclusion
      : "Investigation conclusion pending.",
    limits: file.limitations,
  };
}
