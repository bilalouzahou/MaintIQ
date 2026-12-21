# IndustrialOps — Phase 5: Integrated Engineering Studio

## 1. Project context

Continue developing the existing IndustrialOps engineering portfolio application.

Before implementation, read:

- AGENTS.md
- docs/PROJECT_SPECIFICATION.md
- docs/prompts/PHASE_01_FOUNDATION.md
- docs/prompts/PHASE_01_REDESIGN.md
- docs/prompts/PHASE_02_RELIABILITY.md
- docs/prompts/PHASE_03_HSE_FMEA.md
- docs/prompts/PHASE_04_SUSTAINABILITY.md
- Existing architecture, data model and engineering methodology documentation.

Inspect the actual source code, shared engineering records, calculation utilities, application state, persistence and automated tests.

Verify the previous implementation before introducing new functionality.

Preserve the existing industrial engineering workstation architecture.

Final UI/UX refinement will be performed after the engineering functionality is complete.

## 2. Phase objectives

Implement the complete Engineering Studio workspace.

Transform IndustrialOps from a collection of individual engineering modules into an integrated engineering investigation and decision-support platform.

Connect:

- Mechanical equipment.
- Equipment condition monitoring.
- Maintenance management.
- Reliability engineering.
- FMEA / AMDEC.
- Occupational safety.
- Industrial risk assessment.
- Corrective actions.
- Energy efficiency.
- Environmental sustainability.
- Engineering economics.

The Engineering Studio must be the flagship functionality of the application.

Do not introduce additional primary navigation items.

Do not create another generic administrative dashboard.

## 3. Architecture requirements

- Reuse existing engineering calculation utilities.
- Reuse existing TypeScript models.
- Maintain strict TypeScript typing.
- Use shared application state and local persistence.
- Keep engineering logic independent of React components.
- Maintain consistent asset identifiers.
- Avoid duplicated datasets.
- Avoid duplicated engineering calculations.
- Preserve all previously implemented functionality.
- Ensure changes in source records propagate to integrated analysis.
- Keep presentation components independent of engineering logic.

## 4. Engineering Studio workspace

Create an integrated investigation workspace with contextual views for:

- Asset investigation.
- Engineering findings.
- Intervention comparison.
- Engineering prioritization.
- Case studies.

Reserve comprehensive report generation and export functionality for Phase 6.

Use contextual panels, technical visualizations and interactive analytical components.

The user should be able to select an industrial asset and investigate its mechanical, safety, energy and environmental performance without navigating repeatedly between separate modules.

## 5. Integrated asset investigation

Implement a searchable asset selector connected to the existing Asset Explorer.

For the selected asset, display:

### Technical profile

- Asset identifier.
- Equipment category.
- Facility.
- Technical specifications.
- Operating condition.
- Operating status.
- Equipment criticality.

### Reliability profile

- Operating exposure.
- Failure count.
- MTBF.
- MTTR.
- Observed availability.
- Estimated inherent availability.
- Historical downtime.
- Maintenance costs.
- Latest condition measurements.
- Relevant failure modes.

### Safety profile

- Associated hazards.
- Initial and residual risk assessments.
- High-severity FMEA findings.
- Existing control measures.
- Failed inspections.
- Incidents and near misses.
- Pending corrective actions.

### Energy and environmental profile

- Estimated energy consumption.
- Estimated electricity cost.
- Estimated electricity-related emissions.
- Equipment-specific efficiency indicators.
- Associated energy improvement opportunities.
- Potential annual savings.

Use consistent observation periods where applicable.

Clearly display unavailable or incomplete information.

Do not substitute missing engineering data with invented values.

## 6. Engineering relationship visualization

Create an interactive engineering relationship diagram using SVG or reusable React visualization components.

Represent the selected asset as the central engineering entity.

Connect relevant records, including:

- Equipment measurements.
- Failure records.
- FMEA analyses.
- Maintenance interventions.
- Hazards.
- Incidents.
- Inspections.
- Corrective actions.
- Energy records.
- Efficiency scenarios.

Allow the user to select a related record and inspect its details.

Provide links to the originating workspace.

Distinguish documented relationships from hypothesized engineering relationships.

Do not automatically infer causation simply because two records concern the same equipment.

Avoid unnecessary graph visualization dependencies if a simpler implementation is sufficient.

## 7. Engineering findings engine

Implement a deterministic, rule-based engineering findings engine.

Do not use artificial intelligence, external APIs or opaque predictive models.

Generate findings from existing stored engineering records.

Example finding categories:

### Reliability

- Latest vibration measurement exceeds a configured threshold.
- Repeated equipment failures.
- Declining observed availability.
- High maintenance downtime.
- Overdue preventive maintenance.

### Safety

- High or critical residual risk.
- High-severity failure mode.
- Unresolved failed safety inspection.
- Overdue safety corrective action.
- Unverified control effectiveness.

### Energy

- Significant energy consumption relative to comparable operating conditions.
- Documented energy efficiency deviation.
- Existing improvement scenario with positive estimated savings.
- High specific energy consumption where comparable data is available.

Each finding must include:

- Unique or deterministic identifier.
- Associated asset.
- Engineering domain.
- Finding description.
- Severity or priority.
- Supporting source records.
- Triggering rule.
- Calculation inputs where applicable.
- Relevant threshold.
- Observation date.
- Suggested investigation or intervention.
- Assumptions.
- Limitations.

Document the rule responsible for every generated finding.

Do not generate findings when the required supporting data is unavailable.

Do not represent heuristic findings as confirmed diagnoses.

## 8. Engineering intervention analysis

Allow the user to create and evaluate proposed engineering interventions.

Examples:

- Bearing replacement.
- Shaft alignment correction.
- Preventive maintenance optimization.
- Machine guarding improvement.
- Energy isolation procedure improvement.
- Compressed air leakage reduction.
- Compressor operating optimization.
- Variable-speed pump operation.
- Motor efficiency improvement.

Each intervention should include:

- Unique identifier.
- Associated asset.
- Engineering problem.
- Supporting evidence.
- Proposed action.
- Affected engineering domains.
- Technical assumptions.
- Implementation cost.
- Expected maintenance implications.
- Expected reliability implications.
- Expected safety implications.
- Expected energy implications.
- Expected environmental implications.
- Implementation status.
- Verification status.
- Associated corrective actions.
- Associated efficiency scenarios.

Use existing engineering records and scenario calculations wherever possible.

Do not invent numerical improvements without explicit synthetic inputs.

Distinguish qualitative expectations from calculated quantitative outcomes.

## 9. Before-and-after scenario comparison

Implement a functional comparison workspace.

Allow the user to compare baseline and improved engineering scenarios.

Where sufficient data is available, compare:

- Failure frequency.
- MTBF.
- MTTR.
- Observed availability.
- Equipment downtime.
- Maintenance cost.
- Vibration measurements.
- Initial and residual FMEA scores.
- Initial and residual occupational risk scores.
- Annual energy consumption.
- Annual electricity costs.
- Estimated annual carbon emissions.
- Investment cost.
- Annual financial savings.
- Simple payback period.

Display:

- Baseline value.
- Improved value.
- Absolute change.
- Percentage change where mathematically and methodologically appropriate.
- Engineering units.
- Supporting assumptions.
- Data source.
- Verification status.

Do not express changes in ordinal risk scores or RPN as equivalent percentage reductions in actual accident probability or physical risk.

Distinguish:

- Historical simulated observations.
- Proposed scenario estimates.
- Implemented interventions.
- Verified demonstration outcomes.

Ensure comparisons use compatible units, observation periods and operating conditions.

## 10. Engineering prioritization

Implement a transparent intervention prioritization tool.

Evaluate interventions using separate dimensions:

- Safety urgency.
- Reliability impact.
- Energy-saving potential.
- Financial implications.
- Implementation feasibility.

Display these dimensions independently.

Allow users to compare interventions through a configurable multi-criteria decision matrix.

If a weighted score is implemented:

- Use clearly defined normalized scoring criteria.
- Allow users to inspect and configure weights.
- Validate that weights are non-negative.
- Normalize weights or require their sum to equal 100%.
- Explain the contribution of each criterion.
- Include a sensitivity comparison when weights change.
- Identify missing or uncertain input data.

Do not treat the weighted score as an objective engineering truth.

Do not combine raw MTBF, RPN, energy consumption and financial values directly into an unexplained composite score.

Critical safety findings must remain visible and require separate attention regardless of financial attractiveness.

Do not allow economic savings to automatically override unresolved serious safety concerns.

Clearly identify the tool as educational engineering decision support, not an authorized industrial approval system.

## 11. Integrated engineering investigation workflow

Implement a simple structured workflow:

1. Select an asset.
2. Review supporting engineering records.
3. Identify and document findings.
4. Investigate potential causes.
5. Define proposed interventions.
6. Compare baseline and improved scenarios.
7. Prioritize actions.
8. Record conclusions.
9. Track implementation and verification status.

Allow users to save and reopen engineering investigations.

Each investigation should contain:

- Investigation identifier.
- Associated asset.
- Title.
- Problem statement.
- Observation period.
- Supporting records.
- Engineering findings.
- Proposed interventions.
- Selected intervention.
- Engineering justification.
- Assumptions.
- Limitations.
- Conclusion.
- Investigation status.
- Creation and modification dates.

Preserve investigations through local persistence.

Maintain valid references when associated records are edited or deleted.

## 12. Case study 1 — Cooling pump reliability optimization

Complete the existing cooling pump case study using the same asset and linked records created during earlier phases.

Include:

- Technical equipment description.
- Historical operating conditions.
- Excessive simulated vibration.
- Repeated bearing-related failures.
- Maintenance history.
- Reliability calculations.
- FMEA analysis.
- Relevant occupational hazards.
- Proposed maintenance intervention.
- Associated corrective actions.
- Baseline and improved reliability indicators.
- Baseline and improved vibration measurements.
- Energy implications where supported by data.
- Engineering conclusions.
- Assumptions and limitations.

Ensure that all numerical results derive from existing records or explicitly documented scenario inputs.

Do not present synthetic improvements as experimentally validated results.

## 13. Case study 2 — Compressor energy optimization

Complete the existing compressor energy case study.

Include:

- Equipment specifications.
- Baseline operating conditions.
- Identified energy inefficiency.
- Maintenance and reliability implications.
- Relevant pressure-related and mechanical hazards.
- Proposed optimization.
- Comparable useful-output assumptions.
- Baseline and improved energy consumption.
- Annual electricity savings.
- Estimated avoided emissions.
- Implementation cost.
- Annual net financial savings.
- Simple payback.
- Engineering conclusions.
- Assumptions and limitations.

Reuse the energy calculations and efficiency scenarios implemented during Phase 4.

Do not assume that lower energy consumption necessarily represents improved efficiency if delivered air output also decreases.

## 14. Case study 3 — Mechanical equipment safety improvement

Complete the existing rotating machinery safety case study.

Include:

- Equipment technical profile.
- Identified mechanical hazard.
- Exposure scenario.
- Initial risk assessment.
- Existing inadequate control measures.
- Proposed machine guarding intervention.
- Hierarchy of controls.
- Relevant FMEA records.
- Corrective actions.
- Safety inspection results.
- Residual risk assessment.
- Effectiveness verification.
- Maintenance and operational implications.
- Engineering conclusions.
- Assumptions and limitations.

Use the existing synthetic lathe or other appropriate rotating equipment.

Do not claim professional certification, machinery conformity assessment or regulatory compliance.

## 15. Case study presentation

Create a dedicated case study view within Engineering Studio.

Each case study should be presented as an engineering investigation rather than a generic dashboard.

Use the following structure:

- Engineering problem.
- Equipment and operating context.
- Supporting evidence.
- Analysis methodology.
- Identified findings.
- Proposed intervention.
- Before-and-after comparison.
- Cross-disciplinary implications.
- Engineering conclusion.
- Assumptions and limitations.

Include relevant technical charts, engineering diagrams and linked source records.

All numerical results must remain connected to the underlying engineering data.

Do not hardcode case study conclusions that contradict updated records.

If a case study contains a saved historical snapshot, clearly identify its reference date and distinguish it from current calculated values.

## 16. Cross-workspace integration

Ensure Engineering Studio integrates with:

### Operations Center

- Display important integrated findings.
- Link critical alerts to the relevant investigation.
- Allow equipment selection to open Engineering Studio.

### Asset Explorer

- Display associated investigations.
- Link equipment records to relevant engineering findings.

### Reliability Lab

- Link failure records and FMEA analyses to investigations.
- Display associated interventions.

### Safety & Risk

- Link hazards, inspections and corrective actions.
- Display unresolved safety implications.

### Energy & Environment

- Link efficiency scenarios and improvement opportunities.
- Reuse energy and financial calculations.

Use the existing shared state.

Do not create independent copies of engineering records.

## 17. Engineering methodology documentation

Extend the methodology documentation to explain:

- Integrated asset engineering analysis.
- Evidence-based engineering findings.
- Rule-based decision support.
- Engineering intervention comparison.
- Baseline and improved scenario analysis.
- Multi-criteria decision analysis.
- Normalized scoring and weighting.
- Sensitivity analysis.
- Cross-disciplinary engineering trade-offs.
- Limitations of synthetic engineering data.
- Distinction between estimated and verified outcomes.

Document every implemented finding rule.

Explain that IndustrialOps is a portfolio prototype and is not intended for live industrial control, certified safety assessment or autonomous engineering decision-making.

## 18. Automated testing

Extend the existing test suite to cover:

- Engineering finding generation.
- Threshold-based findings.
- Missing-data handling.
- Deterministic finding identifiers.
- Cross-module record relationships.
- Baseline and improved scenario calculations.
- Unit consistency.
- Invalid scenario comparisons.
- Weighted decision matrix calculations.
- Weight validation.
- Missing decision criteria.
- Safety-priority safeguards.
- Investigation creation and editing.
- Investigation persistence.
- Linked record integrity.
- Recalculation after source data changes.
- Case study calculation consistency.

Include integration tests demonstrating that changes to equipment, reliability, safety or energy records update the relevant integrated analysis.

Do not claim tests have passed unless they have been executed successfully.

## 19. Scope restrictions

Do not introduce additional primary navigation pages.

Do not redesign the overall application shell.

Do not change navigation placement or typography unnecessarily.

Do not introduce artificial intelligence or machine learning.

Do not introduce unsupported predictive maintenance algorithms.

Do not introduce complex digital twin simulation.

Do not introduce external APIs, authentication or cloud infrastructure.

Do not implement unnecessary enterprise management functionality.

Do not implement comprehensive report exports yet.

Do not deploy the application.

Do not push changes to GitHub.

## 20. Documentation and execution

Update:

- README.md.
- docs/ARCHITECTURE.md.
- docs/DATA_MODEL.md.
- docs/ENGINEERING_METHODOLOGY.md.
-