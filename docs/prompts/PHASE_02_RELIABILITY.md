# IndustrialOps — Phase 2: Asset Explorer & Reliability Lab

## 1. Context

Continue developing the existing IndustrialOps application.

Before implementation, read:

- AGENTS.md
- docs/PROJECT_SPECIFICATION.md
- docs/prompts/PHASE_01_FOUNDATION.md
- docs/prompts/PHASE_01_REDESIGN.md
- Existing architecture and engineering methodology documentation.

Inspect the current source code, synthetic dataset, engineering utilities, application state, persistence and automated tests.

The application has been redesigned as an Industrial Engineering Workstation with simplified navigation.

Preserve the current visual identity and application shell.

A comprehensive UI/UX refinement will be performed after the engineering functionality is complete.

Do not spend unnecessary time redesigning navigation, typography, colors or the overall layout during this phase.

## 2. Phase objectives

Implement two fully functional engineering workspaces:

- Asset Explorer.
- Reliability Lab.

The objective is to demonstrate practical mechanical engineering, industrial maintenance and reliability engineering capabilities.

Do not create additional primary navigation items.

Use contextual tabs, split panels and integrated workspace views.

## 3. Architecture requirements

- Reuse existing components and engineering utilities.
- Maintain strict TypeScript typing.
- Keep engineering calculations independent of React components.
- Keep business logic independent of the application layout.
- Use shared application state and local persistence.
- Ensure future UI changes can be made without rewriting engineering logic.
- Avoid unnecessary dependencies.
- Preserve all working Phase 1 functionality.
- Do not duplicate existing calculation utilities.

## 4. Asset Explorer

Create an integrated equipment exploration workspace.

### Equipment selection

Provide a searchable and filterable equipment list.

Support filtering by:

- Facility.
- Equipment category.
- Operating status.
- Criticality.
- Equipment condition.

Allow users to create, edit and delete equipment records.

Validate required fields and numerical inputs.

Protect data relationships when deleting assets. Prevent accidental deletion of equipment with associated engineering records, or provide a clearly explained safe deletion workflow.

### Asset technical profile

Display:

- Asset identifier.
- Equipment name.
- Equipment category.
- Manufacturer.
- Model.
- Installation date.
- Facility and location.
- Rated power.
- Operating hours.
- Operating status.
- Criticality.
- Equipment-specific technical specifications.

Use contextual technical specifications appropriate to the equipment category.

For example:

Centrifugal pumps:
- Rated flow rate.
- Rated head.
- Rotational speed.
- Rated power.

Electric motors:
- Rated power.
- Rated voltage.
- Rated current.
- Rotational speed.

Compressors:
- Operating pressure.
- Rated airflow.
- Rated power.

Clearly identify all specifications as synthetic demonstration data.

### Equipment condition monitoring

Display historical simulated measurements for applicable equipment:

- Vibration in mm/s.
- Temperature in °C.
- Pressure in bar.
- Electrical power in kW.
- Operating hours.

Include:

- Interactive historical trend charts.
- Configurable operating thresholds.
- Threshold reference lines.
- Warning and critical condition indicators.
- Latest recorded measurements.
- Historical measurement selection.
- Measurement dates and units.

Do not claim live sensor connectivity.

Do not generate fake FFT spectra, predictive maintenance results or remaining useful life estimates without appropriate underlying data and engineering models.

### Maintenance and failure history

Display equipment-specific:

- Previous maintenance interventions.
- Failure records.
- Failure causes.
- Repair durations.
- Downtime.
- Maintenance costs.
- Upcoming maintenance activities.

### Cross-module information

Display existing associated safety hazards, FMEA records and energy information from the shared dataset where available.

Do not fully implement the future safety or sustainability workspaces during this phase.

## 5. Reliability Lab

Create a technical reliability analysis workspace with contextual tabs for:

- Reliability analysis.
- Failure analysis.
- Maintenance planning.
- Work orders.

Reserve FMEA functionality for the next development phase.

### Reliability calculations

Implement or reuse validated engineering functions for:

MTBF = Total operating time / Number of failures.

MTTR = Total active repair time / Number of completed repairs.

Observed availability = Uptime / (Uptime + Downtime) × 100.

Estimated inherent availability = MTBF / (MTBF + MTTR) × 100.

Clearly distinguish observed availability from estimated inherent availability.

Distinguish active repair time from total equipment downtime.

Calculate fleet-level reliability using aggregated operating exposure, repair durations and event counts.

Do not calculate fleet reliability by taking unweighted averages of asset-level MTBF or MTTR.

Handle missing data and zero denominators correctly.

### Reliability analysis interface

Include:

- Equipment and facility selectors.
- Observation period selection.
- Calculated reliability indicators.
- Equipment reliability comparison.
- Historical failure frequency.
- Downtime trends.
- Maintenance cost analysis.
- Observed versus inherent availability comparison.

Display formulas, units, assumptions and calculation inputs through contextual information panels.

### Failure analysis

Create a failure analysis workspace containing:

- Searchable failure history.
- Failure cause distribution.
- Failure frequency by equipment.
- Downtime by failure cause.
- Maintenance cost by failure cause.
- Interactive Pareto analysis.

Allow Pareto analysis by failure count, downtime or maintenance cost.

Sort categories in descending order and calculate the cumulative percentage correctly.

Allow users to create and edit failure records.

Ensure changes automatically update related engineering indicators.

## 6. Maintenance planning

Implement a functional maintenance planning system.

Include:

- Preventive maintenance tasks.
- Corrective maintenance tasks.
- Associated equipment.
- Assigned technician.
- Maintenance frequency.
- Estimated duration.
- Priority.
- Due date.
- Task status.
- Overdue indicators.
- Maintenance calendar or timeline.

Allow users to create, edit, complete and reschedule maintenance tasks.

Use the documented demonstration reference date for consistent overdue calculations.

For recurring tasks, calculate the next due date according to a clearly documented scheduling rule.

Prevent duplicate recurring task generation.

## 7. Work order management

Implement work order creation and management inside the Reliability Lab.

Each work order must include:

- Work order identifier.
- Associated equipment.
- Maintenance type.
- Problem description.
- Priority.
- Assigned technician.
- Planned start date.
- Actual start date.
- Completion date.
- Active repair duration.
- Total downtime.
- Maintenance cost.
- Status.
- Resolution notes.

Support the following statuses:

- Pending.
- Planned.
- In progress.
- Completed.

Validate date consistency, required fields and non-negative numerical values.

Allow users to create, edit and update work orders.

Define explicit relationships between work orders, maintenance tasks and failure records.

Prevent double-counting downtime, repairs and maintenance costs across related records.

## 8. Cooling pump reliability case study

Prepare the mechanical engineering portion of the cooling pump case study using the existing primary cooling pump asset.

Include:

- Repeated historical failures.
- Excessive simulated vibration.
- Documented failure causes.
- Maintenance intervention.
- Baseline operating period.
- Improved operating period.
- Before-and-after MTBF.
- Before-and-after MTTR.
- Before-and-after availability.
- Before-and-after vibration measurements.

Use internally consistent synthetic data.

Ensure baseline and improved operating periods are clearly defined and comparable.

Do not present synthetic improvements as experimentally validated results.

Prepare the records for future FMEA, safety and energy analysis.

## 9. Integration with Operations Center

Ensure that changes made in Asset Explorer and Reliability Lab update the Operations Center.

For example:

- Updating an equipment condition updates its schematic status.
- Completing a maintenance task updates overdue maintenance indicators.
- Adding a failure record updates applicable reliability calculations.
- Updating a measurement updates threshold alerts.
- Editing equipment specifications updates the equipment inspector.

Use the existing shared application state.

Do not create independent copies of engineering data for different workspaces.

## 10. Engineering validation

Extend automated tests to cover:

- Reliability calculations.
- Fleet-level aggregation.
- Observation period filtering.
- Zero-failure conditions.
- Missing repair durations.
- Pareto cumulative percentages.
- Maintenance scheduling.
- Overdue task calculations.
- Work order validation.
- Asset relationship integrity.
- Duplicate downtime prevention.
- Persistence and recalculation after data changes.

Include manually verifiable engineering calculation examples.

## 11. Documentation

Update:

- README.md.
- docs/DATA_MODEL.md.
- docs/ENGINEERING_METHODOLOGY.md.
- docs/DEVELOPMENT_ROADMAP.md.

Document:

- Implemented functionality.
- Engineering formulas.
- Calculation inputs.
- Data relationships.
- Assumptions and limitations.
- Synthetic case study details.

## 12. Scope restrictions

Do not implement the full Safety & Risk workspace yet.

Do not implement the full Energy & Environment workspace yet.

Do not implement the full Engineering Studio yet.

Do not redesign the entire application.

Do not add unnecessary primary navigation pages.

Do not introduce cloud infrastructure, authentication or external APIs.

Do not deploy the application.

Do not push changes to GitHub.

## 13. Execution and verification

Present a concise implementation plan after inspecting the existing codebase.

Then proceed directly with implementation.

Create and modify actual project files.

Run:

- TypeScript type checking.
- ESLint.
- Automated tests.
- Production build verification.

Inspect the implemented workspaces if browser access is available.

Fix identified errors before declaring the phase complete.

At completion, provide:

- Implemented functionality.
- Files created and modified.
- Engineering calculations implemented.
- Actual test and build results.
- Known limitations.
- Remaining functionality.
- Suggested Git commit message.

Prioritize engineering correctness, functional integration and maintainability over visual perfection.

Begin Phase 2 now.