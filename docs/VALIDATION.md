# Phase 6 verification guide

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
