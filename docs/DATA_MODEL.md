# Synthetic data model

The version 2 envelope contains data and application settings. IDs are unique within each table. Dates are ISO calendar dates and measurement timestamps use UTC.

| Entity | Records | Relationship and meaning |
|---|---:|---|
| Facility | 4 | Cooling and ventilation, workshop, utilities, technical equipment |
| Asset | 20 | Facility ID, category, rated electrical kW, snapshot condition and status |
| EquipmentMeasurement | 240 | Monthly simulated vibration in mm/s and temperature in °C per asset |
| MaintenanceTask | 20 | Asset, due date and completion flag |
| WorkOrder | 40 | Completed preventive or corrective event, downtime and active repair hours |
| FailureRecord | 30 | Same asset and date as its corrective order |
| FMEARecord | 6 | Asset failure mode and three integer ratings |
| Hazard | 20 | One exposure description per asset |
| RiskAssessment / ControlMeasure | 20 each | Shared hazard and asset IDs |
| Incident | 10 | Includes near misses, distinguished by a flag |
| SafetyInspection | 15 | Dated asset check and pass flag |
| CorrectiveAction | 20 | Hazard, asset, deadline and completion flag |
| EnergyRecord | 240 | One estimated record per asset-month with operating hours and load |
| EfficiencyScenario | 3 | Improved load and illustrative capital cost in EUR |

ApplicationSettings holds theme, name, tariff, emission factor and source, and ascending priority cutoffs. The schema distinguishes simulated, observed and estimated origins. There are no real equipment readings.

All trends end December 2025. Period selection uses the last 3, 6 or 12 complete months. Facility and category restrict every section. Open incidents exclude near misses. Asset counts, risk, alerts and deadlines reflect 31 December. Annual scenarios always use 12 months. PMP-001, CMP-001 and LAT-001 anchor the future pump, compressor and guarding studies respectively.
