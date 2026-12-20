# Engineering methodology

All examples use illustrative data. Calculations retain precision until chart or display formatting. Missing, invalid or undefined scalar results return null and appear as a dash when applicable.

## Reliability

Pool hours and events over matching assets and months. Each corrective work order represents a completed repair. Simulated operating hours serve as uptime. Downtime includes planned stops and delays. Idle time outside service demand is excluded. Orders are allocated to their event month and assumed non-overlapping.

| Indicator | Formula | Reference |
|---|---|---|
| MTBF | operating hours / failures | 2,400 / 6 = 400 h |
| MTTR | active repair hours / completed repairs | 36 / 6 = 6 h |
| Observed availability | 100 × uptime / (uptime + downtime) | 100 × 2,400 / 2,436 ≈ 98.52% |
| Estimated inherent availability | 100 × MTBF / (MTBF + MTTR) | 100 × 400 / 406 ≈ 98.52% |

The equal percentages here assume all downtime was active repair. Inherent availability excludes logistics and scheduled stops. Zero events leave the corresponding mean unavailable.

## Prioritization

Risk = likelihood × severity, both integers 1–5. A 4 × 5 assessment scores 20. Default low, moderate, high and critical intervals are 1–4, 5–11, 12–19 and 20–25. FMEA RPN = severity × occurrence × detection, all integers 1–10. The example 8 × 6 × 5 gives 240. Synthetic moderate, high and critical RPN thresholds start at 80, 150 and 250.

Alerts include high and critical hazard scores and critical FMEA priorities. Attention also includes non-normal condition or overdue tasks. Scores support screening only. They cannot establish risk acceptability.

## Energy and electricity

Estimated kWh = electrical kW × load fraction [0, 1] × hours. At 75 kW × 0.85 × 6,000 h the estimate is 382,500 kWh. Multiplication by €0.12/kWh gives €45,900. At 0.4 kg CO₂e/kWh the estimate is 153,000 kg CO₂e. Both rates are synthetic, fixed across the selected period. Heat exchanger ratings cover skid auxiliaries.

Potential savings = baseline − improved kWh at unchanged hours and rated power. Reduction = 100 × savings / positive baseline. A negative difference indicates increased use. Annual potential sums modeled opportunities only. Simple payback = investment / positive annual financial savings, so €12,000 / €10,800 per year ≈ 1.11 years. This ignores discounting, demand charges, degradation and changes in operating costs.

## Reading the workstation

Equipment filters restrict the aggregation scope. Selecting a symbol or event only changes the inspector. Trends uses the same scope as System view. An alert counts one qualifying hazard or FMEA record, so a single asset can have several alerts. Critical assets use stored equipment condition independently of risk priority. The event log includes both incidents and near misses. The incident indicator excludes near misses.

The strip scales 1,000 kWh to 1 MWh and 1,000,000 kWh to 1 GWh. Emissions above the tonne boundary use 1 t = 1,000 kg. Hover for baseline units. The inspector plots dated simulated observations without inferring intermediate measurements or actual flow.
