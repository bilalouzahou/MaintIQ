# Engineering methodology

All examples use illustrative data. Calculations retain precision until chart or display formatting. Missing, invalid or undefined scalar results return null and appear as a dash when applicable.

## Reliability

Pool hours and events over matching assets and months. Only completed corrective orders represent repairs. Simulated operating hours serve as uptime. Downtime includes planned stops and delays. Idle time outside service demand is excluded. Started orders are allocated to their actual start month and assumed non-overlapping.

| Indicator | Formula | Reference |
|---|---|---|
| MTBF | operating hours / failures | 2,400 / 6 = 400 h |
| MTTR | active repair hours / completed repairs | 36 / 6 = 6 h |
| Observed availability | 100 × uptime / (uptime + downtime) | 100 × 2,400 / 2,436 ≈ 98.52% |
| Estimated inherent availability | 100 × MTBF / (MTBF + MTTR) | 100 × 400 / 406 ≈ 98.52% |

The equal percentages here assume all downtime was active repair. Inherent availability excludes logistics and scheduled stops. Zero events leave the corresponding mean unavailable.

### Observation and repair records

Select the final 3, 6 or 12 months of 2025. Count failures by occurrence. Orders in progress contribute recorded downtime and incurred EUR. Only completed corrective orders enter MTTR. A missing completed repair duration makes MTTR unavailable for the group. A missing monthly log from installation onward makes uptime-dependent ratios unavailable for that scope. Energy totals cover recorded months only. Operating hours plus allocated downtime cannot exceed available calendar hours. Dates have day precision. The model assumes disjoint stops and does not reconstruct overlapping intervals or split orders at month boundaries.

For Pareto analysis group matching failures by case-insensitive cause. Sum counts or linked order amounts, sort descending and calculate 100 × running sum / total. For counts 3 and 1 the shares accumulate to 75% and 100%. A zero total has no percentage. Unlinked failures add no amounts. Failure cohorts can include later orders, so their totals can differ from start-month analysis.

### Maintenance and monitoring

An unfinished task is overdue strictly before 2025-12-31. Zero interval means one time. On completion add the interval in UTC calendar days to the later of due date and reference date. A 90-day task due December 15 generates March 31, 2026. Completed entries are closed and repeat submissions generate no duplicate. Reschedule through the open task editor.

Each channel uses its latest available simulated observation. Warning and critical upper limits are inclusive. The initial pairs are 4.5 and 7.1 mm/s, 75 and 90 °C, 9 and 11 bar, 100% and 115% of original rated kW, and 600 and 660 h per month. These are editable teaching assumptions. They do not certify machine health. Threshold alerts are separate from the manually assessed snapshot condition.

### Synthetic PMP-001 example

WO-21 records coupling realignment and seal replacement on June 30. Equal exposure makes the two windows comparable. The first three events concern coupling misalignment and seal leakage. October records one seal wear event.

| 2025 period | Exposure | Failures | Active repair | Downtime | MTBF | MTTR | Observed | Est. inherent | Mean vibration |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jan–Jun | 2,700 h | 3 | 18 h | 24 h | 900 h | 6 h | 99.12% | 99.34% | 8 mm/s |
| Jul–Dec | 2,700 h | 1 | 2 h | 4 h | 2,700 h | 2 h | 99.85% | 99.93% | 2.5 mm/s |

Vibration is the arithmetic mean of six samples per window in the seed. The comparison illustrates a hypothesis and provides no experimental evidence of causation. The separate critical assessment and maintenance status reflect the snapshot review of recurring faults and overdue seal inspection.

## Prioritization

Risk = likelihood × severity, both integers 1–5. A 4 × 5 assessment scores 20. Default low, moderate, high and critical intervals are 1–4, 5–11, 12–19 and 20–25. FMEA RPN = severity × occurrence × detection, all integers 1–10. The example 8 × 6 × 5 gives 240. Synthetic moderate, high and critical RPN thresholds start at 80, 150 and 250.

Alerts include latest channel exceedances, high and critical hazard scores and critical FMEA priorities. Attention also includes non-normal condition or overdue tasks. Scores support screening only. They cannot establish risk acceptability.

## Energy and electricity

Estimated kWh = electrical kW × load fraction [0, 1] × hours. At 75 kW × 0.85 × 6,000 h the estimate is 382,500 kWh. Multiplication by €0.12/kWh gives €45,900. At 0.4 kg CO₂e/kWh the estimate is 153,000 kg CO₂e. Both rates are synthetic, fixed across the selected period. Heat exchanger ratings cover skid auxiliaries.

Potential savings = baseline − improved kWh at unchanged hours and rated power. Reduction = 100 × savings / positive baseline. A negative difference indicates increased use. Annual potential sums modeled opportunities only. Simple payback = investment / positive annual financial savings, so €12,000 / €10,800 per year ≈ 1.11 years. This ignores discounting, demand charges, degradation and changes in operating costs.

## Reading the workstation

Equipment filters restrict the aggregation scope. Selecting a symbol or event only changes the inspector. Trends uses the same scope as System view. An alert counts one qualifying channel, hazard or FMEA record, so a single asset can have several alerts. Critical assets use stored equipment condition independently of risk priority. The event log includes both incidents and near misses. The incident indicator excludes near misses.

The strip scales 1,000 kWh to 1 MWh and 1,000,000 kWh to 1 GWh. Emissions above the tonne boundary use 1 t = 1,000 kg. Hover for baseline units. The inspector plots dated simulated observations without inferring intermediate measurements or actual flow.
