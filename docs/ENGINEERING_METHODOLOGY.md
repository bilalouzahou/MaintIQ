# Engineering methodology

## Reading reports

The observation window filters timestamped samples, failure events, started orders and monthly electricity logs. The maintenance schedule, safety registers, inspections, FMEA and latest-channel alerts describe the full asset record at the review date. Annual scenarios and the January–June versus July–December comparison retain their own time bases. Facility-only hazards are outside a single-asset report. Review these separately in Safety & Risk.

Availability and exposure require complete operating logs since installation. Electricity estimates include the available months without extrapolating missing observations. CSV retains underlying numeric precision. Report tables round for display. A missing result cannot support a zero-savings or zero-risk conclusion.

Saved investigation notes remain the author's assessment even when the evidence changes. Check each linked source, verify duty equivalence and review suspended scores before reusing a decision. A matching study supplies context when there is no investigation. No intervention is selected automatically.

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

Estimated kWh = electrical kW × load fraction [0, 1] × hours. At 75 kW × 0.85 × 6,000 h the estimate is 382,500 kWh. Multiplication by €0.12/kWh gives €45,900. At 0.4 kg CO₂e/kWh the estimate is 153,000 kg CO₂e. Both defaults are synthetic. Monthly tariffs can override Settings. The grid factor applies retrospectively to all historical kWh. This model estimates electricity-related indirect emissions only. Heat exchanger ratings cover skid auxiliaries.

Potential savings = baseline − improved kWh with independently specified electrical duties. Logged defaults weight power by hours, load by electrical capacity-hours and tariff by kWh. Missing months are excluded without extrapolation. Reduction = 100 × savings / positive baseline. A negative difference indicates increased use. Annual potential counts the highest net positive proposal per asset among those reducing energy. Implemented and verified projects are excluded. No measured savings are inferred. Simple payback = investment / positive annual financial savings, so €12,000 / €10,800 per year ≈ 1.11 years. Net savings include electricity savings plus other savings less added annual costs. Adding €200 savings and €1,000 costs to the example gives €10,000 net and 1.2 years. This ignores discounting, demand charges and degradation.

Rated comparisons assume coincident design conditions. Pump hydraulic kW uses water density 1,000 kg/m³ × 9.81 m/s² × flow in m³/s × head in m / 1,000. Fan specific power divides input by m³/s. Compressor specific energy divides input by m³/h at the stated delivery basis. Compare only like pressure and volume references. Cooling COP divides thermal capacity by electrical input. Torque uses 90% of electrical watts divided by rad/s at rated rpm. Exchanger skid W/m² describes auxiliary intensity only. Check duty equivalence before interpreting changes.

## Reading the workstation

Equipment filters restrict the aggregation scope. Selecting a symbol or event only changes the inspector. Trends uses the same scope as System view. An alert counts one qualifying channel, hazard or FMEA record, so a single asset can have several alerts. Critical assets use stored equipment condition independently of risk priority. The event log includes both incidents and near misses. The incident indicator excludes near misses.

The strip scales 1,000 kWh to 1 MWh and 1,000,000 kWh to 1 GWh. Emissions above the tonne boundary use 1 t = 1,000 kg. Hover for baseline units. The inspector plots dated simulated observations without inferring intermediate measurements or actual flow.

## Phase 3 scoring and verification

Use integer ordinal ratings. These demonstration rankings establish neither legal compliance nor certified acceptability. An ordinal score difference cannot quantify accident probability. Consider consequences and exposure separately.

| FMEA rating | Severity | Occurrence | Detection before effect |
|---|---|---|---|
| 1–2 | Negligible disruption | Exceptional | Almost certain |
| 3–4 | Minor degradation | Uncommon | Likely |
| 5–6 | Reduced service | Occasional | Moderate |
| 7–8 | Service loss | Repeated | Unlikely |
| 9–10 | Severe to catastrophic | Frequent to persistent | Remote to undetectable |

Within each band choose the higher number for worse conditions and justify the choice. Rank severity 9–10 first even at low RPN. Operations flags critical current RPN and high or critical current matrix risk. Use initial RPN until action verification or closure. Use initial matrix risk until all measures and the assessment are verified. Overview residual counts include proposals. Settings cutoffs are inclusive.

Likelihood 1 through 5 means rare, unlikely, possible, likely and almost certain. Severity progresses from minor impact through first aid, medical treatment, permanent injury and fatality. Consider elimination, substitution, engineering, administrative measures and PPE in that order. Document evidence separately from effectiveness.

LAT-001 starts with a reachable chuck during run-down despite a partial guard. HZ-5 scores 4 × 5 = 20. CA-5 records an interlocked guard on June 30 and SI-5 records a simulated July 8 check. Restricted access changes likelihood to 1. Potential fatal entanglement remains credible if contact occurs, so severity remains 5 and residual risk is 5. This synthetic arrangement has no professional certification or machinery standards validation.

PMP-001 links coupling faults and elevated vibration to possible bearing degradation. FM-0 starts at 9 × 7 × 5 = 315. After WO-21 the illustrative review lowers occurrence to 3, giving 135. Detection stays at 5. HZ-0 separately considers unexpected motion during service. Drive isolation and stored pressure checks in SI-0 support 4 × 5 = 20 to 2 × 5 = 10. Neither comparison proves causation.

Compliance pools compliant checks divided by compliant plus non-compliant checks, multiplied by 100. Completion counts all outcomes except unassessed over all items. Two compliant, one failed, one inapplicable and one unassessed give 66.67% compliance and 80% completion. Empty denominators are unavailable. A fully recorded inspection can still fail. Actions without completion are pending and overdue only if due before 2025-12-31. Implementation requires a date and evidence. Verified and closed statuses require effectiveness review.

## Phase 5 integrated investigation

Start with the equipment ID. Inspect technical duty, exposure, failures, work, FMEA, hazards, reviews and estimated energy together. An equipment link identifies shared context. A failure's order or a corrective action's source documents a specific relationship. Similar dates or trends alone cannot establish causation. Test potential causes independently.

The analysis window covers the final 3, 6 or 12 months of 2025. Studies use all 12. Latest channels, current registers, due dates and annual alternatives are independent of this filter. Findings use the reference date unless tied to a dated sample. Missing samples cannot trigger limits. No recorded events does not establish a complete event history.

### Finding rules

| Finding | Trigger and interpretation |
|---|---|
| Channel limit | Latest available sample reaches its asset warning or critical threshold, inclusive. Critical takes precedence. Hours use monthly logs. |
| Recurring failures | At least two events in the window. Review cause groups before inferring a repeated mechanism. |
| Extended downtime | Started orders total at least 24 hours in the window, including planned work. |
| Overdue preventive work | Incomplete preventive task due strictly before the reference date. |
| Availability decline | H2 observed availability below H1 with complete equal positive exposure and installation by January 1. |
| Elevated current or residual risk | Greater of active and residual score reaches the configured high or critical cutoff. A proposed higher residual warrants scrutiny too. |
| Effectiveness pending | Assessment or any control lacks Verified status. |
| Serious failure mode | Active severity at least 9 or active RPN at the critical setting or above. Verified or closed recommendation activates revised ratings. Severe consequences remain visible even after verification. |
| Inspection follow-up | At least one failed item lacks a verified or closed corrective action for that inspection and item. |
| Overdue action | Incomplete action due before the reference date. Urgent maps to critical, others to high. |
| Potential electricity savings | Proposed annual scenario with positive baseline minus alternative kWh. Use saved duties or all twelve logs and positive hours and loads on both sides. Check net savings separately. |

All cutoffs are demonstration choices. The dataset lacks a measured useful-output history, so there is no inferred specific-energy fault or confirmed leak. Nameplate indicators describe design conditions.

### Comparisons and cases

Change equals comparison minus baseline. Relative change divides by the nonzero baseline and multiplies by 100. Availability differences use percentage points. RPN and risk differences use score units only. Energy savings use the opposite sign convention, baseline minus alternative. Annual savings and payback follow the Phase 4 calculations. A scenario linked to an intervention supplies its investment, avoiding double counting.

- PMP-001 uses two six-month windows and the service history above. New demonstration records describe bearing housing vibration on three coupling and seal jobs. Existing local histories remain unchanged. Bearing degradation is an FMEA hypothesis. The data do not prove three bearing failures. The separate flow-trimming estimate cannot be credited to realignment.
- CMP-001 compares logged input with proposed duty at assumed equal useful air volume, pressure and quality. A lower load may instead reflect reduced service. Verify delivery, stored-energy hazards and maintenance implications before drawing an efficiency conclusion.
- LAT-001 compares the guarding ratings and checks the assessment, verified action and SI-5 guarding item. Spindle wear is a separate FMEA issue. A lower score or a simulated check cannot certify conformity.

Optional reliability estimates supply explicit failure and repair counts, active repair time, total downtime, maintenance expense and mean vibration. Shared MTBF, MTTR and availability formulas apply at unchanged exposure. Active repair cannot exceed downtime. Downtime plus exposure must fit the calendar since installation. Changes to exposure or period invalidate the comparison until reviewed. Similar service and sampling remain assumptions. Verification notes document a user's review. They cannot convert estimates into measurements.

### Multi-criteria decision analysis

Rate each option independently for safety urgency, reliability improvement, energy savings, financial benefit and implementation feasibility. Use 0 negligible, 1 low, 2 moderate, 3 high and 4 very high. For feasibility a high rating means easier execution. Record evidence, trade-offs and uncertainty in assumptions. These subjective judgments use a linear scale for teaching. Raw risk scores, EUR and operating hours are never added.

Each weight is between 0 and 100 with a positive sum. Divide each by that sum. Contribution in points equals 100 × normalized weight × rating / 4. Sum the contributions and compare against equal weights. Ratings of 0, 1, 2, 3 and 4 yield 50 with equal weights and 100 with all weight on feasibility. This sensitivity illustrates how preferences can change the result. Missing ratings suppress totals. Every high or critical safety finding suspends totals for the equipment regardless of weights. A human must review safety separately even when no rule fires.

IndustrialOps is a synthetic portfolio prototype. It cannot provide live industrial control, certified safety assessment, autonomous decisions or permission to operate.
