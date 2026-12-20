# Synthetic data model

The version 3 envelope contains data and application settings. IDs are unique within each table. Dates are ISO calendar dates and measurement timestamps use UTC.

| Entity | Records | Relationship and meaning |
|---|---:|---|
| Facility | 4 | Cooling and ventilation, workshop, utilities, technical equipment |
| Asset | 20 | Facility, location, installation, manufacturer, model, category specifications, rated kW, criticality, condition, status and channel limits |
| EquipmentMeasurement | 240 | Dated vibration, temperature, power and optional pressure |
| MaintenanceTask | 20 | Asset, type, assignment, estimate, priority, due date, interval, completion and predecessor |
| WorkOrder | 40 | Type, assignment, priority, problem, plan, start, completion, status, notes, optional task, downtime, active repair and EUR |
| FailureRecord | 30 | Cause, occurrence date and optional unique corrective order on the same asset |
| FMEARecord | 6 | Asset failure mode and three integer ratings |
| Hazard | 20 | One exposure description per asset |
| RiskAssessment / ControlMeasure | 20 each | Shared hazard and asset IDs |
| Incident | 10 | Includes near misses, distinguished by a flag |
| SafetyInspection | 15 | Dated asset check and pass flag |
| CorrectiveAction | 20 | Hazard, asset, deadline and completion flag |
| EnergyRecord | 240 | One estimated record per asset-month with operating hours and load |
| EfficiencyScenario | 3 | Improved load and illustrative capital cost in EUR |

ApplicationSettings holds theme, name, tariff, emission factor and source, and ascending priority cutoffs. The schema distinguishes simulated, observed and estimated origins. There are no real equipment readings.

Counts describe the seed. Asset IDs are stable. Every dependent row must resolve to an asset. Any dependency blocks deletion. Asset specification values follow the ordered labels for the selected category. Every channel has an increasing warning and critical pair. Measurement timestamps are unique per asset. Monthly exposure and load are unique per asset and month. New assets start without invented observations.

Pending and planned orders have no actual dates or incurred amounts. In-progress orders have a start. Completed orders also need a completion and resolution. The planned date cannot follow the actual start. An order can reference a task of the same type on its asset. Task closure is independent. Failures may precede corrective work. Only orders own downtime, active repair duration and maintenance cost. Null duration represents unknown time. A predecessor can have at most one successor.

All trends end December 2025. Period selection uses the last 3, 6 or 12 complete months. Facility and category restrict every section. Open incidents exclude near misses. Asset counts, risk, alerts and deadlines reflect 31 December. Annual scenarios always use 12 months. PMP-001, CMP-001 and LAT-001 anchor the future pump, compressor and guarding studies respectively.
