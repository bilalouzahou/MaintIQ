import type { Dataset, Asset, Hazard, CorrectiveAction } from "../models";
export const checklist = [
  "Machine guarding",
  "Mechanical equipment condition",
  "Electrical safety",
  "Emergency exits",
  "Fire protection",
  "Personal protective equipment",
  "Workplace housekeeping",
  "Equipment maintenance",
  "Energy isolation procedures",
];
const categories: Record<Asset["category"], Hazard["category"]> = {
  Pump: "Pressure-related",
  Cooling: "Chemical",
  Compressor: "Pressure-related",
  Motor: "Electrical",
  "Heat exchanger": "Thermal",
  Ventilation: "Mechanical",
  "Rotating machinery": "Mechanical",
};
export function addSafety(
  d: Dataset,
  a: Asset,
  i: number,
  mode: string,
  description: string,
  control: string,
  due: string,
  watch: boolean,
) {
  const { id: assetId, location, facilityId } = a;
  const lathe = i === 5,
    pump = i === 0,
    study = pump || lathe,
    hazardId = "HZ-" + i,
    owner = lathe ? "L. Martin" : "A. Silva",
    date = "2025-01-31";
  const likelihood = study ? 4 : watch ? 3 : 1 + (i % 3),
    severity = study ? 5 : watch ? 4 : 2 + (i % 2);
  const scenario = lathe
    ? "Operator reaches past the partial chuck guard during run-down"
    : pump
      ? "Unexpected rotation during coupling and seal service"
      : description + " during maintenance access";
  const category = pump ? "Mechanical" : categories[a.category];
  const consequences = study
    ? "Potentially fatal entanglement or crushing"
    : category === "Mechanical"
      ? "Entanglement and severe hand injury"
      : category === "Electrical"
        ? "Shock or burns"
        : category === "Chemical"
          ? "Inhalation injury"
          : category === "Thermal"
            ? "Contact burns"
            : "Impact from fluid jet";
  const improvement = lathe
    ? "Fit interlocked chuck guard"
    : pump
      ? "Add lockable drive isolation and stored-pressure verification"
      : control;
  const evidence = lathe
    ? "Guard installation log G5"
    : pump
      ? "Isolation register P1"
      : "";
  const verification = study
    ? "SI-" + i + " simulated functional check satisfactory"
    : "";
  const justification = pump
    ? "Drive isolation makes unexpected motion less likely. Contact severity remains unchanged."
    : study
      ? "Restricted access reduces exposure likelihood. Contact could still cause the same injury."
      : "Retain baseline until further evidence is reviewed.";
  d.hazards.push({
    id: hazardId,
    assetId,
    category,
    location,
    facilityId,
    description: pump ? "Unexpected coupling motion" : description,
    scenario,
    personnel: lathe ? "Machine operators" : "Maintenance technicians",
    consequences,
    owner,
    date,
    review: "2026-03-01",
    status: study ? "Verified" : "Proposed",
  });
  d.risks.push({
    id: "RA-" + i,
    assetId,
    hazardId,
    likelihood,
    severity,
    residual: { likelihood: lathe ? 1 : pump ? 2 : likelihood, severity },
    justification,
  });
  const link = { assetId, hazardId, owner };
  d.controls.push(
    {
      ...link,
      id: "CM-" + i,
      stage: "Existing",
      control: lathe
        ? "Partial guard with open access gap"
        : "Maintenance access permit",
      level: lathe ? "Engineering controls" : "Administrative controls",
      status: "Verified",
      due: date,
      evidence: "Baseline survey " + hazardId,
      verification: lathe
        ? "Gap confirmed, insufficient alone"
        : "Permit records sampled",
    },
    {
      ...link,
      id: "ADD-" + i,
      stage: "Additional",
      control: improvement,
      level: study ? "Engineering controls" : "Administrative controls",
      status: study ? "Verified" : "Proposed",
      due: study ? "2025-07-01" : due,
      evidence,
      verification,
    },
  );
  const action: CorrectiveAction = {
    id: "CA-" + i,
    assetId,
    owner,
    source: "hazards",
    sourceId: hazardId,
    action: improvement,
    type: "Corrective",
    priority: study || watch ? "High" : "Medium",
    date,
    due: study ? "2025-07-01" : due,
    status: study ? "Verified" : "Planned",
    completion: study ? "2025-06-30" : undefined,
    evidence,
    verification,
  };
  d.actions.push(action);
  if (i % 2 === 0)
    d.incidents.push({
      id: "IN-" + i,
      assetId,
      date: "2025-03-12",
      location,
      nearMiss: i % 4 === 2,
      description: scenario,
      actual: i % 4 === 2 ? "No harm" : "Work interruption",
      potential: consequences,
      immediate: "Access suspended",
      investigator: owner,
      status: i % 6 === 0 ? "Investigating" : "Closed",
      factors: "Incomplete shift handover",
      whys: [
        {
          id: "W1",
          question: "Why was exposure possible?",
          answer: "Access restrictions were omitted from the briefing",
          evidence: "Shift log",
          cause: "Missing handover checklist",
        },
      ],
    });
  if (i < 15)
    d.inspections.push({
      id: "SI-" + i,
      assetId,
      date: "2025-07-08",
      items: checklist.map((label, j) => ({
        id: "I" + j,
        label:
          lathe && j === 0
            ? "Machine guarding · chuck interlock test"
            : pump && j === 8
              ? "Energy isolation · drive and pressure check"
              : label,
        result:
          watch && j === 7
            ? "Non-compliant"
            : i === 2 && j === 6
              ? "Not assessed"
              : j === 0 && a.category === "Heat exchanger"
                ? "Not applicable"
                : "Compliant",
      })),
    });
  if (study || watch) {
    const id = "FM-" + i;
    const [fn, cause, effect, prevention, detect, fix] = pump
      ? [
          "Circulate cooling water",
          "Coupling misalignment under repeated loads",
          "Elevated vibration and seal damage",
          "Alignment checks",
          "Vibration rounds",
          "Realign coupling and replace seal",
        ]
      : lathe
        ? [
            "Rotate workpiece",
            "Lubricant loss",
            "Excessive runout",
            "Lubrication rounds",
            "Runout checks",
            "Add spindle lubrication alarm",
          ]
        : a.category === "Cooling"
          ? [
              "Remove process heat",
              "Joint fatigue",
              "Low refrigerant pressure",
              "Joint servicing",
              "Leak alarm",
              "Replace fatigued joints",
            ]
          : a.category === "Motor"
            ? [
                "Drive dryer fan",
                "Moisture ingress",
                "Winding short circuit",
                "Enclosure seals",
                "Insulation checks",
                "Improve enclosure sealing",
              ]
            : [
                "Supply compressed air",
                "Filter fouling",
                "Reduced flow",
                "Filter service",
                "Pressure trend",
                "Add differential pressure alarm",
              ];
    d.fmea.push({
      id,
      assetId,
      function: fn,
      mode: pump ? "Bearing degradation" : mode,
      cause,
      local: effect,
      system: "Loss of service · " + a.name,
      prevention,
      detectionControl: detect,
      severity: study ? 9 : 6,
      occurrence: study ? 7 : 4,
      detection: 5,
      revised: {
        severity: study ? 9 : 6,
        occurrence: 3,
        detection: pump ? 5 : 4,
      },
      justification: pump
        ? "WO-21 addressed misalignment. Lower simulated vibration supports reduced occurrence, with unchanged detection."
        : "Projected ratings assume successful intervention and follow-up checks.",
    });
    d.actions.push({
      ...action,
      id: "FA-" + i,
      source: "fmea",
      sourceId: id,
      action: fix,
      ...(pump
        ? { evidence: "WO-21", verification: "Jul–Dec vibration review" }
        : {
            status: "Open",
            completion: undefined,
            evidence: "",
            verification: "",
            due,
          }),
    });
  }
}
