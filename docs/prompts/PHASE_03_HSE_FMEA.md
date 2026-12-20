# IndustrialOps — Phase 3: Occupational Safety, Industrial Risk & FMEA

## 1. Project context

Continue developing the existing IndustrialOps engineering portfolio application.

Before implementation, read:

- AGENTS.md
- docs/PROJECT_SPECIFICATION.md
- docs/prompts/PHASE_01_FOUNDATION.md
- docs/prompts/PHASE_01_REDESIGN.md
- docs/prompts/PHASE_02_RELIABILITY.md
- Existing architecture, data model and engineering methodology documentation.

Inspect the actual implementation, engineering calculation utilities, synthetic dataset, application state, persistence and automated tests.

Verify that Phase 2 functionality is working before extending the application.

Preserve the existing industrial workstation architecture.

A comprehensive UI/UX refinement will be performed after all engineering functionality is implemented.

## 2. Phase objectives

Implement:

- FMEA / AMDEC within Reliability Lab.
- The Safety & Risk workspace.
- Industrial hazard management.
- Interactive occupational risk assessment.
- Hierarchy of controls.
- Incident and near-miss investigation.
- Safety inspections.
- Corrective and preventive action management.
- Integration between mechanical reliability and occupational safety.

Do not introduce additional primary navigation items.

Avoid creating independent management dashboards for each feature.

Use contextual tabs, integrated panels and shared equipment records.

## 3. Architecture requirements

- Reuse existing TypeScript data models where appropriate.
- Reuse existing engineering calculation utilities.
- Keep engineering calculations independent of React components.
- Maintain strict TypeScript typing.
- Validate forms and persisted records.
- Preserve local persistence.
- Use the existing shared application state.
- Maintain consistent asset identifiers across modules.
- Avoid duplicated records and calculation logic.
- Keep application functionality independent of the navigation layout.

## 4. FMEA / AMDEC

Implement a functional Failure Mode and Effects Analysis tool within Reliability Lab.

Each FMEA record must include:

- Unique analysis identifier.
- Associated equipment.
- Equipment function.
- Failure mode.
- Failure cause.
- Local and system-level failure effects.
- Existing preventive controls.
- Existing detection controls.
- Severity score.
- Occurrence score.
- Detection score.
- Initial Risk Priority Number.
- Recommended corrective action.
- Responsible person.
- Target completion date.
- Action status.
- Revised severity score.
- Revised occurrence score.
- Revised detection score.
- Residual Risk Priority Number.
- Assessment justification.

Use integer scores from 1 to 10.

Calculate:

RPN = Severity × Occurrence × Detection.

Provide documented scoring criteria for severity, occurrence and detection.

Higher detection scores must represent poorer detectability.

Calculate residual RPN using the revised scores.

Include:

- Searchable and filterable FMEA table.
- Equipment-specific FMEA records.
- Create, edit and delete functionality.
- Initial versus residual RPN comparison.
- Failure mode prioritization.
- Configurable RPN thresholds.
- High-severity indicators.
- Corrective action tracking.
- Before-and-after visualizations.

Do not treat RPN alone as a sufficient criterion for risk acceptability.

High-severity failure modes must remain visible even when their RPN is relatively low.

Distinguish proposed improvements from implemented and verified corrective measures.

## 5. Safety & Risk workspace

Create an integrated occupational safety workspace with contextual views for:

- Risk overview.
- Hazard register and risk assessment.
- Incidents and near misses.
- Safety inspections.
- Corrective actions.

Use compact engineering indicators rather than oversized dashboard cards.

Display:

- Total identified hazards.
- High and critical initial risks.
- High and critical residual risks.
- Open incidents.
- Near-miss reports.
- Inspection compliance.
- Overdue corrective actions.

Derive all indicators from shared stored records.

## 6. Hazard register

Implement a searchable and editable hazard register.

Support the following hazard categories:

- Mechanical.
- Electrical.
- Thermal.
- Chemical.
- Ergonomic.
- Fire.
- Pressure-related.
- Environmental.

Each hazard must include:

- Unique identifier.
- Associated equipment, where applicable.
- Facility and location.
- Hazard description.
- Hazardous event or exposure scenario.
- Exposed personnel.
- Potential consequences.
- Existing control measures.
- Initial risk assessment.
- Additional proposed control measures.
- Residual risk assessment.
- Responsible person.
- Assessment date.
- Review date.
- Assessment status.

Allow users to create, edit, search and filter hazard records.

Link equipment-related hazards to Asset Explorer and the Operations Center.

## 7. Interactive 5×5 risk matrix

Implement an interactive occupational risk assessment tool.

Use likelihood and severity scores from 1 to 5.

Calculate:

Risk score = Likelihood × Severity.

Use the existing configurable demonstration thresholds:

- Low: 1–4.
- Moderate: 5–11.
- High: 12–19.
- Critical: 20–25.

Provide clearly documented scoring definitions.

Create an interactive color-coded 5×5 matrix with:

- Likelihood on the horizontal axis.
- Severity on the vertical axis.
- Risk score displayed inside each cell.
- Initial risk marker.
- Residual risk marker.
- Interactive cell selection.
- Risk classification legend.
- Initial and residual risk comparison.
- Assessment justification.
- Associated control measures.

Allow users to select likelihood and severity through both the matrix and validated input controls.

Ensure all displayed risk classifications update when scores or configured thresholds change.

Explain that the matrix is a demonstration prioritization method and does not establish legal compliance or certified risk acceptability.

Do not represent a reduction in ordinal risk score as an equivalent reduction in actual accident probability.

## 8. Hierarchy of controls

Implement the five levels of occupational risk control:

1. Elimination.
2. Substitution.
3. Engineering controls.
4. Administrative controls.
5. Personal protective equipment.

Create a clear interactive hierarchy visualization.

Allow users to associate multiple control measures with a hazard.

Each control measure should include:

- Control description.
- Hierarchy level.
- Implementation status.
- Responsible person.
- Target date.
- Completion evidence.
- Effectiveness verification.

Distinguish existing controls from proposed controls.

Do not automatically reduce risk scores simply because a control has been proposed.

Require a justified reassessment of residual risk.

## 9. Incident and near-miss management

Implement incident and near-miss reporting.

Each record should include:

- Incident identifier.
- Incident type.
- Date and location.
- Associated equipment.
- Description.
- Actual consequences.
- Potential consequences.
- Immediate actions.
- Investigation status.
- Contributing factors.
- Root causes.
- Corrective and preventive actions.
- Responsible investigator.

Provide functional creation, editing, filtering and investigation workflows.

Implement a structured 5 Whys analysis tool.

Allow investigators to record successive questions, answers, supporting evidence and identified root causes.

Do not assume that every incident has a single root cause.

Allow identified causes to generate linked corrective actions.

## 10. Safety inspections

Implement customizable safety inspection checklists covering:

- Machine guarding.
- Mechanical equipment condition.
- Electrical safety.
- Emergency exits.
- Fire protection.
- Personal protective equipment.
- Workplace housekeeping.
- Equipment maintenance.
- Energy isolation procedures.

Each checklist item must support:

- Compliant.
- Non-compliant.
- Not applicable.
- Not assessed.

Calculate inspection compliance as:

Compliance (%) = Compliant applicable items / Assessed applicable items × 100.

Exclude not-applicable and not-assessed items from the compliance denominator.

Display inspection completion separately so incomplete inspections cannot appear fully compliant.

Handle zero assessed items as unavailable rather than 100% compliant.

Allow failed inspection items to generate linked corrective actions.

Prevent accidental duplicate action generation.

## 11. Corrective and preventive actions

Implement a shared corrective action management system.

Actions may originate from:

- Equipment failures.
- FMEA analyses.
- Hazard assessments.
- Incident investigations.
- Safety inspections.

Each action must include:

- Unique identifier.
- Source record type and identifier.
- Associated equipment.
- Action description.
- Priority.
- Responsible person.
- Creation date.
- Deadline.
- Status.
- Completion date.
- Completion evidence.
- Effectiveness review.
- Verification status.

Support statuses such as:

- Open.
- Planned.
- In progress.
- Implemented.
- Verified.
- Closed.

Distinguish action implementation from effectiveness verification.

Use the documented demonstration reference date for overdue calculations.

Ensure changes propagate to all related workspaces.

## 12. Mechanical equipment safety case study

Develop the second major engineering investigation involving rotating mechanical equipment with inadequate machine guarding.

Use an existing asset from the synthetic dataset, preferably the lathe or another appropriate rotating machine.

Include:

- Hazard identification.
- Exposure scenario.
- Potential injury consequences.
- Existing inadequate controls.
- Initial likelihood and severity assessment.
- Initial risk score.
- Proposed engineering control.
- Machine guarding improvement.
- Corrective action implementation.
- Inspection and effectiveness verification.
- Residual likelihood and severity assessment.
- Residual risk score.
- Before-and-after comparison.

Example demonstration assessment:

Initial likelihood = 4.
Initial severity = 5.
Initial risk score = 20.

Residual likelihood = 1.
Residual severity = 5.
Residual risk score = 5.

Explain why severity may remain unchanged while likelihood decreases.

Do not claim that the proposed guarding arrangement has been professionally certified or validated against machinery safety standards.

## 13. Cooling pump case study integration

Extend the existing cooling pump reliability case study.

Connect its mechanical failure records to:

- Bearing degradation FMEA.
- Excessive simulated vibration.
- Mechanical hazards.
- Maintenance intervention.
- Applicable energy isolation considerations.
- Corrective actions.
- Revised FMEA scores.
- Residual safety risk assessment.

Ensure the records remain linked through the same asset identifier.

Do not duplicate the cooling pump into an independent case study dataset.

Prepare the case study for energy performance analysis during Phase 4.

## 14. Operations Center integration

Update the existing Operations Center so that:

- New high-risk hazards update risk indicators.
- Equipment-related hazards appear in the equipment inspector.
- Critical FMEA findings contribute to engineering alerts according to documented rules.
- Failed inspections appear in relevant equipment records.
- Corrective action completion