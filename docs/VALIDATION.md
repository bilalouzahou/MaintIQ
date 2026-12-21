# Local verification guide

Run the commands in the [README](../README.md) from the project root using Node 24. Use a disposable browser profile or back up existing data before editing. The reference values below assume the original synthetic records and default settings. Reset preserves settings.

## Reference checks

| Scope | Independent check | Expected result |
|---|---|---|
| PMP-001, full year | 5,400 operating hours / 4 failures | MTBF 1,350 h |
| PMP-001, full year | 20 active hours / 4 completed corrective repairs | MTTR 5 h |
| PMP-001, full year | 100 × 5,400 / (5,400 + 28) | Observed availability 99.4842% |
| PMP-001, full year | 100 × 1,350 / (1,350 + 5) | Estimated inherent availability 99.631% |
| PMP-001, July–December | 2,700 hours / 1 failure | MTBF 2,700 h |
| FM-0 | 9 × 7 × 5 then 9 × 3 × 5 | RPN 315 then 135, severity still 9 |
| LAT-001, HZ-5 | 4 × 5 then 1 × 5 | 20 then 5 after verification |
| CMP-001, full year | 110 kW × 0.87 × 5,526 h | 528,838.2 kWh |
| CMP-001, proposed | 110 kW × (0.87 − 0.62) × 5,526 h | 151,965 kWh annual potential |
| CMP-001, proposed | 151,965 × 0.4 and 151,965 × 0.12 | 60,786 kg CO₂e and 18,235.80 EUR avoided annually |
| CMP-001, proposed | 12,000 / 18,235.80 | Simple payback about 0.66 years |

## Browser regression procedure

1. In each source workspace choose PMP-001. Follow Generate report and check that the asset and corresponding report type are selected. Compare the results with the reference table. Change the window and verify the historical rows change while annual alternatives retain their labeled basis.
2. In Studio select a saved investigation with a justified choice. Compare the decision, evidence, implementation status and safety hold against Prioritization. Choose another window and confirm the scope warning.
3. Enter an author and custom title. Preview all five reports in A4 portrait. Verify repeated table headers, legible units, missing values and the absence of navigation and export controls. Inspect the PDF in both themes. Check keyboard access and narrow screens.
4. Download monthly CSV and compare raw numeric cells with their rounded display. Use a spreadsheet text import with UTF-8 and comma delimiters. Preserve identifiers as text.
5. Back up the current state, change a preference, restore the backup and refresh. Confirm that edits, links and settings survive. Cancel a replacement and try malformed JSON. Neither operation should change current records.
6. Change a monthly load and tariff in a disposable copy. Check the estimate in Energy, Studio and the report. Saved annual plans retain their own inputs. Restore the original backup when finished.

## Automated coverage

Vitest covers scalar and pooled formulas, relationship validation, the simulated calendar, scoring, decisions, migration and persistence. The report suite checks every seeded asset across all five report types, period boundaries, missing logs, safety verification, recalculation, CSV escaping and invalid selections. Storage tests simulate cancellation, invalid files, write failures and reload. Browser pagination and native print dialogs require separate checks. These checks validate the software against the documented synthetic assumptions. They cannot validate industrial equipment or certify controls.

## Workspace walkthroughs

### Reports and data portability

1. Choose equipment in Asset Explorer, Reliability Lab, Safety & Risk or Energy & Environment and follow **Generate report**. Alternatively open **Engineering Studio → Reports** and select equipment there.
2. Choose a technical, reliability, safety, energy or integrated report. Select the investigation for an integrated review. Set the final 3, 6 or 12 months of 2025, optionally replacing the title and adding an author. Review the evidence and limitations before sharing.
3. Choose **Print / Save as PDF** and select Save as PDF in the browser. Use A4 portrait at default scale and turn off browser headers and footers. Each populated table has a separate **CSV** download.
4. Use **Settings → Download JSON backup** before resetting, replacing records or changing origins. A backup includes all investigations and preferences. Keep the unencrypted file private. Choose **Restore JSON backup** to validate a version 4 file, then confirm replacement. Restore replaces the complete dataset and settings. CSV files are for analysis only.

### Investigate an asset

1. Open Engineering Studio and choose Case studies. Review PMP-001 for alignment and bearing symptoms, CMP-001 for annual electrical duties or LAT-001 for guarding evidence. Select a branch in the evidence map to inspect a record and open its source workspace.
2. Choose Asset investigation and review Findings. Expand a finding for the exact rule, limits and supporting record links. Create an investigation, record hypotheses and select evidence. Its observation window ends in December 2025.
3. Under Interventions add options with qualitative impacts. Link an existing action and annual efficiency scenario where applicable. Optionally enter all six synthetic reliability inputs for the same exposure. Use Energy & Environment to create additional annual scenarios.
4. Use Prioritization to compare ratings against equal weights. Missing ratings and serious safety issues suppress totals. Edit the investigation to justify a selection and record conclusions. Edit each option to track implementation and verification separately.
5. Reopen the file from the asset selector and investigation list. Records persist in the same browser. Reset removes investigations as well as edits. The three live studies follow current data without requiring a reset.

### Explore the pump case

1. Open Asset Explorer and select PMP-001. Monitoring shows dated simulated readings, upper limits and monthly operating logs. Edit a limit or reading to update Operations Center alerts. Edit the assessed condition separately to update the schematic.
2. Open Reliability Lab. Compare the two six-month pump periods below Monthly history. Select PMP-001 and open Failure analysis to rank causes by count, downtime or cost.
3. Reschedule or complete a task in Maintenance planning. Create a work order for the same equipment and maintenance type. Link a corrective order from the failure editor to attribute its downtime and cost.
4. Use Settings to restore the original demonstration records. Reset discards local engineering edits and retains preferences.

The registry supports search, five filters, category-specific specifications and confirmed deletion of unlinked equipment. Add hours in Monitoring for each month in service to make new equipment eligible for complete exposure calculations. Changes stay in this browser profile and origin.

### Safety and reliability walkthrough

In Reliability Lab select PMP-001 and open FMEA / AMDEC. Review the bearing analysis and linked action, then compare failure history and the two vibration periods. In Safety & Risk open the LAT-001 assessment, switch between initial and residual selection and inspect the two controls. The safety inspections tab contains the corresponding chuck guard check. Filter inspections by Failed to assign follow-up work. In incidents, add a Why and identify a cause before assigning work from the saved row. Use Corrective actions to implement, document and verify the result. See [engineering methodology](ENGINEERING_METHODOLOGY.md) for the rating assumptions and reproducible examples.
