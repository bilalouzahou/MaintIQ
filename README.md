# IndustrialOps

Academic engineering portfolio prototype exploring how mechanical reliability, occupational safety and electricity use relate across shared equipment. All records are synthetic. The application runs locally without a backend, remote fonts, API keys or cloud services.

## Phase 1

Operations Center and Settings are available. The graphite workstation defaults to dark mode on first use. Use the rail to change workspaces or expand its labels. Filter by facility, category, equipment and period. Select an SVG symbol or a log entry to inspect an asset without narrowing the fleet totals. Switch between vibration and temperature in the inspector. Trends retains the six interactive charts and supporting indicators. Asset attention lists equipment requiring review. Settings controls the workspace name, theme, electricity assumptions, priority thresholds and confirmed dataset reset. Asset Explorer, Reliability Lab, Safety & Risk, Energy & Environment and Engineering Studio show their planned scope.

The demonstration covers 20 assets in four facilities from January through December 2025. The fixed snapshot is 31 December 2025. A cooling pump with recurring seal problems, a loaded screw compressor and a lathe with guarding concerns provide the starting records for later case studies.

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

The illustrative tariff of €0.12/kWh and emission factor of 0.4 kg CO₂e/kWh have no official provenance. Operating conditions and thresholds are educational assumptions. No live sensors, certified safety decisions or institutional affiliation are implied. The schematic illustrates design direction only. It is neither live telemetry nor a certified P&ID. Phase 1 engineering records are read-only outside reset.

## Screenshots

The [screenshots directory](screenshots/) is reserved for future dashboard and case study captures.

