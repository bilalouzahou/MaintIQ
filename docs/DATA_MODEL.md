# Synthetic data model

## Phase 6 interchange

A backup is a UTF-8 JSON object with numeric `version` equal to 4, `data` matching Dataset and `settings` matching ApplicationSettings. The session notice, unsaved form inputs, report configuration and calculated indicators are excluded. Version 4 files without investigations load with an empty list. Older startup migrations do not apply to file imports. New validation checks monthly downtime even without a log, rejects coincident measurement instants at millisecond precision and applies the monthly input ceiling to asset ratings. Earlier version 4 browser data failing only the new checks remains available for correction with a warning.

CSV rows carry equipment ID, observation window, snapshot date, table name and basis. The file uses a UTF-8 BOM, comma separators, quoted fields, doubled internal quotes and CRLF records. Null and absent values produce empty cells. Formula-like text is prefixed with an apostrophe. Numeric negatives retain their signs. Import ID and date columns as text to avoid spreadsheet coercion.

The version 4 envelope contains data and application settings. IDs are unique within each table. Dates are ISO calendar dates and measurement timestamps use UTC.

| Entity | Records | Relationship and meaning |
|---|---:|---|
| Facility | 4 | Cooling and ventilation, workshop, utilities, technical equipment |
| Asset | 20 | Facility, location, installation, manufacturer, model, category specifications, rated kW, criticality, condition, status and channel limits |
| EquipmentMeasurement | 240 | Dated vibration, temperature, power and optional pressure |
| MaintenanceTask | 20 | Asset, type, assignment, estimate, priority, due date, interval, completion and predecessor |
| WorkOrder | 40 | Type, assignment, priority, problem, plan, start, completion, status, notes, optional task, downtime, active repair and EUR |
| FailureRecord | 30 | Cause, occurrence date and optional unique corrective order on the same asset |
| FMEARecord | 6 | Asset function, mode, cause, effects, controls, two rating triples and rationale |
| Hazard | 20 | One exposure description per asset |
| RiskAssessment / ControlMeasure | 20 / 40 | One initial and residual pair per hazard, multiple staged controls with evidence |
| Incident | 10 | Incident or near miss with investigation status and multiple identified causes in Why rows |
| SafetyInspection | 15 | Dated asset checklist with stable item IDs and four outcomes |
| CorrectiveAction | 26 | Source, equipment, owner, priority, dates, evidence, status and effectiveness review |
| EnergyRecord | 240 | One estimated record per asset-month with operating hours and load |
| EfficiencyScenario | 3 | Improved load and capital cost with optional saved annual plan |

Phase 4 keeps the version 4 envelope. Monthly inputKW and tariff overrides take precedence over asset electrical rating and Settings. Blank overrides follow those defaults. Legacy logs use a synthetic operating log and constant mean load assumption. Consumption, cost and emissions are derived. Legacy scenarios follow logs until saved. A saved plan freezes the two electrical duties, rates, other savings, additional costs, intervention, assumptions and user-reported status. Settings add factor year, region and basis with synthetic defaults.

ApplicationSettings holds theme, name, tariff, emission factor and source, and ascending priority cutoffs. The schema distinguishes simulated, observed and estimated origins. There are no real equipment readings.

Counts describe the seed. Asset IDs are stable. A facility-only hazard and its dependents use an empty equipment ID. All other equipment references resolve to stored assets. Any dependency blocks deletion. Asset specification values follow the ordered labels for the selected category. Every channel has an increasing warning and critical pair. Measurement timestamps are unique per asset. Monthly exposure and load are unique per asset and month. New assets start without invented observations.

Pending and planned orders have no actual dates or incurred amounts. In-progress orders have a start. Completed orders also need a completion and resolution. The planned date cannot follow the actual start. An order can reference a task of the same type on its asset. Task closure is independent. Failures may precede corrective work. Only orders own downtime, active repair duration and maintenance cost. Null duration represents unknown time. A predecessor can have at most one successor.

All trends end December 2025. Period selection uses the last 3, 6 or 12 complete months. Operations Center applies facility and category filters to its summary. Studio uses the selected equipment. Open incidents exclude near misses. Asset counts, risk, alerts and deadlines reflect 31 December. Annual scenarios use a 2025 duty limit of 8,760 hours independently of the trend filter. Energy also supports a one-month view. PMP-001, CMP-001 and LAT-001 anchor the pump, compressor and guarding studies respectively.

Each FMEA has exactly one shared recommendation. Other actions reference failures, hazards, failed inspection items or identified incident causes. The source and action must agree on equipment. Each finding or cause permits one corrective and one preventive action. Keep linked findings intact and record follow-up checks in a separate inspection. Hazard controls and assigned work have independent reviews. Completing work never changes matrix ratings automatically.

## Phase 5 investigations

Dataset.investigations defaults to an empty list. An investigation owns an ID, assetId, title, problem, 3/6/12 month window, evidence keys, findings, hypotheses, assumptions, limitations, optional preferred option ID, justification, conclusion, status, weights and UTC creation and modification timestamps. Timestamps describe editing time. Engineering observations retain the simulation calendar. Selection requires justification and closure requires a conclusion.

Interventions are nested under their investigation and inherit the equipment. IDs are unique within a file. Each stores problem, evidence, action, affected domains, assumptions, five qualitative implications, cost or linked scenario cost, optional action and scenario references, nullable ratings, optional projected duty, implementation state and verification evidence. Only implemented options can have verification evidence. Empty evidence means unverified. Scenario status and corrective action reviews are separate.

Evidence uses table/ID keys. Validation rejects removal or reassignment of referenced rows, including actions and scenarios. Update the file or intervention links first. Derived findings have deterministic IDs from asset, rule title and sorted supporting keys. They recalculate on demand. Authored notes and ratings remain as entered and should be reconsidered after source changes. No source data is frozen by a study.
