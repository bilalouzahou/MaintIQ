# IndustrialOps

Academic engineering portfolio prototype exploring how mechanical reliability, occupational safety and electricity use relate across shared equipment. All records are synthetic. The application runs locally without a backend, remote fonts, API keys or cloud services.

## Phase 4

Operations Center, Asset Explorer, Reliability Lab, Safety & Risk, Energy & Environment and Settings are available. The graphite workstation defaults to dark mode on first use. Use the rail to change workspaces or expand its labels. Filter by facility, category, equipment and period. Select an SVG symbol or a log entry to inspect an asset without narrowing the fleet totals. Switch between vibration and temperature in the inspector. Trends retains the six interactive charts and supporting indicators. Asset attention lists equipment requiring review. Settings controls the workspace name, theme, electricity assumptions, priority thresholds and confirmed dataset reset. Engineering Studio remains planned.

The demonstration covers 20 assets in four facilities from January through December 2025. The fixed snapshot is 31 December 2025. A cooling pump with recurring seal problems, a loaded screw compressor and a lathe with guarding concerns provide the starting records for later case studies.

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

Vitest covers formula references, unavailable values, relationships, filters, settings and persistence. Preview serves the local production build on a separate origin.

## Architecture and methods

React, strict TypeScript and Vite power the interface. React Router handles navigation. Tailwind CSS, a local shadcn/ui-style Button, Lucide and Recharts provide the shared presentation layer. Zustand holds Zod-validated application state backed by LocalStorage.

Fleet MTBF divides pooled operating hours by failures. MTTR divides active repair hours by completed repairs. Observed availability uses uptime divided by uptime plus all downtime. Risk uses likelihood × severity and FMEA adds occurrence and detection to severity through multiplication. Estimated kWh equals rated kW × load factor × hours. Cost and emissions multiply kWh by the respective rate.

- [Architecture](docs/ARCHITECTURE.md)
- [Data model and reference period](docs/DATA_MODEL.md)
- [Engineering formulas, examples and assumptions](docs/ENGINEERING_METHODOLOGY.md)
- [Planned modules](docs/DEVELOPMENT_ROADMAP.md)

## Limits

The illustrative tariff of €0.12/kWh and emission factor of 0.4 kg CO₂e/kWh have no official provenance. Operating conditions and thresholds are educational assumptions. No live sensors, certified safety decisions or institutional affiliation are implied. The schematic illustrates design direction only. It is neither live telemetry nor a certified P&ID. Use Energy & Environment to compare logged months and inspect equipment. Select one asset to create or edit a monthly estimate. Efficiency analysis starts with the available annual duty. Check the assumptions before saving a scenario, then use Improvement opportunities to compare, edit or delete proposals. All savings are modelled. Version 4 storage upgrades Phase 2 by retaining editable records and preferences while replacing the former read-only safety and FMEA examples.

## Screenshots

The [screenshots directory](screenshots/) is reserved for future dashboard and case study captures.


### Safety and reliability walkthrough

In Reliability Lab select PMP-001 and open FMEA / AMDEC. Review the bearing analysis and linked action, then compare failure history and the two vibration periods. In Safety & Risk open the LAT-001 assessment, switch between initial and residual selection and inspect the two controls. The safety inspections tab contains the corresponding chuck guard check. Filter inspections by Failed to assign follow-up work. In incidents, add a Why and identify a cause before assigning work from the saved row. Use Corrective actions to implement, document and verify the result. See [engineering methodology](docs/ENGINEERING_METHODOLOGY.md) for the rating assumptions and reproducible examples.
