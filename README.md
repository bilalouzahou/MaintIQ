# IndustrialOps

Academic engineering portfolio prototype exploring how mechanical reliability, occupational safety and electricity use relate across shared equipment. All records are synthetic. The application runs locally without a backend, remote fonts, API keys or cloud services.

## Workstation

Operations Center, Asset Explorer, Reliability Lab, Safety & Risk, Energy & Environment and Settings are available. The graphite workstation defaults to dark mode on first use. Use the bottom navigation to change workspaces. Open Simulation in the header to inspect generic equipment illustrations and stored operating states. Filter by facility, category, equipment and period. Select an SVG symbol or a log entry to inspect an asset without narrowing the fleet totals. Switch between vibration and temperature in the inspector. Trends retains the six interactive charts and supporting indicators. Asset attention lists equipment requiring review. Settings controls the workspace name, theme, electricity assumptions, priority thresholds and confirmed dataset reset. Engineering Studio brings these records together for an asset investigation.

The demonstration covers 20 assets in four facilities from January through December 2025. The fixed snapshot is 31 December 2025. A cooling pump with recurring seal problems, a loaded screw compressor and a lathe with guarding concerns anchor the three live case studies.

### Reports and data portability

1. Choose equipment in Asset Explorer, Reliability Lab, Safety & Risk or Energy & Environment and follow **Generate report**. Alternatively open **Engineering Studio → Reports** and select equipment there.
2. Choose a technical, reliability, safety, energy or integrated report. Select the investigation for an integrated review. Set the final 3, 6 or 12 months of 2025, optionally replacing the title and adding an author. Review the evidence and limitations before sharing.
3. Choose **Print / Save as PDF** and select Save as PDF in the browser. Use A4 portrait at default scale and turn off browser headers and footers. Each populated table has a separate **CSV** download.
4. Use **Settings → Download JSON backup** before resetting, replacing records or changing origins. A backup includes all investigations and preferences. Keep the unencrypted file private. Choose **Restore JSON backup** to validate a version 4 file, then confirm replacement. Restore replaces the complete dataset and settings. CSV files are for analysis only.

See the [verification guide](docs/VALIDATION.md) for scope, reference values and browser checks.

### Investigate an asset

1. Open Engineering Studio and choose Case studies. Review PMP-001 for alignment and bearing symptoms, CMP-001 for annual electrical duties or LAT-001 for guarding evidence. Select a branch in the evidence map to inspect a record and open its source workspace.
2. Choose Investigate and review Findings. Expand a finding for the exact rule, limits and supporting record links. Create an investigation, record hypotheses and select evidence. Its observation window ends in December 2025.
3. Under Interventions add options with qualitative impacts. Link an existing action and annual efficiency scenario where applicable. Optionally enter all six synthetic reliability inputs for the same exposure. Use Energy & Environment to create additional annual scenarios.
4. Use Prioritization to compare ratings against equal weights. Missing ratings and serious safety issues suppress totals. Edit the investigation to justify a selection and record conclusions. Edit each option to track implementation and verification separately.
5. Reopen the file from the asset selector and investigation list. Records persist in the same browser. Reset removes investigations as well as edits. The three live studies follow current data without requiring a reset.

### Explore the pump case

1. Open Asset Explorer and select PMP-001. Monitoring shows dated simulated readings, upper limits and monthly operating logs. Edit a limit or reading to update Operations Center alerts. Edit the assessed condition separately to update the schematic.
2. Open Reliability Lab. Compare the two six-month pump periods below Monthly history. Select PMP-001 and open Failure analysis to rank causes by count, downtime or cost.
3. Reschedule or complete a task in Maintenance planning. Create a work order for the same equipment and maintenance type. Link a corrective order from the failure editor to attribute its downtime and cost.
4. Use Settings to restore the original demonstration records. Reset discards local engineering edits and retains preferences.

The registry supports search, five filters, category-specific specifications and confirmed deletion of unlinked equipment. Add hours in Monitoring for each month in service to make new equipment eligible for complete exposure calculations. Changes stay in this browser profile and origin.

## Run locally

Use Node.js 24 and npm. Install from the project directory with network access once.

```sh
npm ci
npm run dev
```

Open the loopback URL printed by Vite (default http://127.0.0.1:3000/). Use the same browser, host and port to retain records. Clearing browser storage removes local settings. In PowerShell use npm.cmd if script execution is restricted.

## Verify

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

Vitest covers formula references, unavailable values, relationships, filters, settings and persistence. Preview serves the local production build on a separate origin. If IPv4 loopback is unavailable, run `npm run preview -- --host ::1 --port 5183` after building and open the URL Vite prints. The verified IPv6 address was `http://[::1]:5183/`. Browser records are scoped to each origin. The lockfile selects WebAssembly Rollup for Windows compatibility.

## Architecture and methods

React, strict TypeScript and Vite power the interface. React Router handles navigation. Tailwind CSS, a local shadcn/ui-style Button, Lucide and Recharts provide the shared presentation layer. Zustand holds Zod-validated application state backed by LocalStorage.

Fleet MTBF divides pooled operating hours by failures. MTTR divides active repair hours by completed repairs. Observed availability uses uptime divided by uptime plus all downtime. Risk uses likelihood × severity and FMEA adds occurrence and detection to severity through multiplication. Estimated kWh equals rated kW × load factor × hours. Cost and emissions multiply kWh by the respective rate.

- [Architecture](docs/ARCHITECTURE.md)
- [Data model and reference period](docs/DATA_MODEL.md)
- [Engineering formulas, examples and assumptions](docs/ENGINEERING_METHODOLOGY.md)
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)

## Limits

The illustrative tariff of €0.12/kWh and emission factor of 0.4 kg CO₂e/kWh have no official provenance. Operating conditions and thresholds are educational assumptions. No live sensors, certified safety decisions or institutional affiliation are implied. The schematic illustrates design direction only. It is neither live telemetry nor a certified P&ID. Use Energy & Environment to compare logged months and inspect equipment. Select one asset to create or edit a monthly estimate. Efficiency analysis starts with the available annual duty. Check the assumptions before saving a scenario, then use Improvement opportunities to compare, edit or delete proposals. All savings are modelled. Version 4 storage upgrades Phase 2 by retaining editable records and preferences while replacing the former read-only safety and FMEA examples.

## Screenshots

![Engineering Studio reviewing synthetic compressor data](screenshots/report.png)


### Safety and reliability walkthrough

In Reliability Lab select PMP-001 and open FMEA / AMDEC. Review the bearing analysis and linked action, then compare failure history and the two vibration periods. In Safety & Risk open the LAT-001 assessment, switch between initial and residual selection and inspect the two controls. The safety inspections tab contains the corresponding chuck guard check. Filter inspections by Failed to assign follow-up work. In incidents, add a Why and identify a cause before assigning work from the saved row. Use Corrective actions to implement, document and verify the result. See [engineering methodology](docs/ENGINEERING_METHODOLOGY.md) for the rating assumptions and reproducible examples.

## Phase 7 visual system

The shell shares a graphite and orange palette, persisted light and dark modes, and locally bundled Outfit (Fontsource, SIL Open Font License 1.1). Select equipment, risk cells, evidence branches or dated events for contextual detail.

- Use the semantic colors and type sizes in `src/style.css`. Reserve orange for interaction and keep condition labels alongside their colors.
- Use `src/components/visual/Equipment.tsx` inside a technical stage. Pass a stored asset or use the static reservoir context. The belt drive represents generic rotating machinery. Illustrations are schematic, with no manufacturer geometry, measured speeds or quantified flows.
- Share transitions from `src/components/visual/visual.css`. Only operational assets can animate rotors or flow. Respect reduced motion in both CSS and chart configuration.
- Keep essential indicators visible and expose supporting evidence through contextual views. Use stored values for comparisons, never decorative data.
