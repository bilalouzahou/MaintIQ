![MaintIQ — Maintenance with Intelligent Analysis](public/brand/maintiq.svg)

# MaintIQ

**Maintenance with Intelligent Analysis**

MaintIQ is a local-first industrial engineering portfolio project. It uses a shared equipment register to investigate how maintenance decisions affect reliability, worker exposure and electricity use.

**All engineering data is simulated.** The application has no connection to live industrial equipment. It is an educational prototype without commercial validation or safety certification.

## Engineering objectives

- Compare equipment performance over matching operating periods and distinguish repair time from total downtime.
- Trace a failure mode or hazard to controls, corrective work and evidence of effectiveness.
- Estimate the energy, emissions and financial implications of an intervention while keeping its assumptions visible.

Phase 11B.1 presents nine items of equipment from the original 20-asset dataset. The reference date is 31 December 2025. The full dataset remains in local storage and JSON backups. Settings and theme controls are in the header.

## Four engineering workspaces

| Workspace | Engineering tasks |
| --- | --- |
| Monitoring | Select a station or utility to inspect condition, specifications, operating time, alerts and simulated trends. |
| Reliability | Compare failure counts, repair time, availability and cost. Rank causes by count, downtime or cost and expand FMEA for safety context. |
| Energy | Select a load to inspect monthly estimates and adjust constant power, hours, tariff and power reduction. |
| Simulator | Explore the pump case, review historical comparisons, compare three editable maintenance strategies or generate reports. |

## Integrated case study

### Cooling pump reliability · PMP-001

Compare the six months before and after coupling realignment and seal replacement. Each period contains 2,700 operating hours. Failures fall from three to one, so MTBF rises from 900 to 2,700 hours. Mean sampled vibration falls from 8 to 2.5 mm/s. The comparison illustrates an association. Two short windows cannot establish causation.

## Interactive assumptions

Simulator uses January–June pump MTBF and MTTR as editable starting values. Scheduled time includes operation and active repair. Annual repair downtime equals scheduled hours × MTTR / (MTBF + MTTR). First-year benefit equals hours avoided × hourly loss less incremental intervention cost. Planned stops, delays and production changes are excluded. The illustrative strategy inputs are sensitivity examples without empirical calibration.

Energy starts with the selected load or largest contributor. Initial power is annual logged energy divided by running hours, falling back to rated input. The trial uses a flat tariff and unchanged operating hours and assumes the same useful output. Verify feasibility separately. Neither trial changes saved data or enters historical reports.

## Methods and assumptions

| Indicator | Calculation |
| --- | --- |
| Mean time between failures (MTBF) | Operating hours ÷ failure count |
| Mean time to repair (MTTR) | Active repair hours ÷ completed corrective repairs |
| Observed availability | 100 × uptime ÷ (uptime + all downtime) |
| Estimated inherent availability | 100 × MTBF ÷ (MTBF + MTTR) |
| FMEA risk priority number | Severity × occurrence × detection, each rated 1–10 |
| Hazard score | Likelihood × severity, each rated 1–5 |
| Estimated electricity | Electrical input in kW × load fraction × operating hours |
| Cost and emissions | kWh × tariff in €/kWh or kWh × factor in kg CO₂e/kWh |
| Simple payback | Investment ÷ positive annual financial savings |

Fleet reliability pools hours and events across the same scope. Missing exposure and zero denominators can leave indicators unavailable. Reporting windows cover the final 3, 6 or 12 months of 2025. Annual scenarios retain their own duty assumptions.

The default tariff and emission factor of 0.4 kg CO₂e/kWh are illustrative. The schematic shows design direction only. Motion is symbolic and does not measure speed or flow. Risk bands, findings and rankings support discussion and require independent engineering review. See the [methodology](docs/ENGINEERING_METHODOLOGY.md) for worked examples and limits.

## Run locally

From the cloned repository root, use Node.js 24 and npm. The first install requires registry access unless dependencies are cached.

~~~sh
npm ci
npm run dev
~~~

Open the URL printed by Vite, normally http://127.0.0.1:3000/. In PowerShell, use npm.cmd if script execution is restricted. No backend, credentials or external services are required.

### Reports and local data

- Open **Simulator → Reports and exports** and select equipment. Choose a period and select **Preview report**. The default summary separates operating performance from failure modes, hazards and review priorities. The full integrated investigation and specialist reports remain available in the report type selector.
- Use **Print / Save as PDF** with A4 portrait and browser headers and footers disabled. Use **CSV** to download individual tables before display rounding.
- Records and preferences stay in localStorage for the current browser profile and origin. Changing host or port opens a separate store. Clearing site data removes local edits.
- Use **Settings → Download JSON backup** before resetting or moving data. Keep backups private because they are unencrypted. **Restore JSON backup** validates a version 4 file and asks before replacing all records and preferences. Reset restores the synthetic dataset and keeps preferences.

## Verification

~~~sh
npm run typecheck
npm run lint
npm test
npm run build
~~~

Vitest covers calculations, boundary conditions, linked records, investigations, reporting and storage. Run **npm run preview** after building to inspect the production bundle locally. The [validation guide](docs/VALIDATION.md) includes reference values and browser walkthroughs.

## Technology and architecture

React 19 and strict TypeScript run on Vite 7 with React Router hash navigation. Tailwind CSS 4, Radix Slot, Recharts and Lucide support the interface. Zustand manages state and Zod validates records and relationships. ESLint and Vitest provide static checks and automated tests. The lockfile selects WebAssembly Rollup for Windows compatibility.

Workspaces share equipment IDs. An edit passes through validation and the store before views recompute indicators. The report builder uses the same engineering functions as the workspaces. Printed pages and CSV files draw from the same report tables. See the [architecture notes](docs/ARCHITECTURE.md).

### Project structure

| Path | Responsibility |
| --- | --- |
| src/app, src/components | Configuration, navigation, shared controls, charts and SVG equipment drawings |
| src/data, src/models, src/store | Synthetic dataset, schemas, persistence and migration |
| src/engineering | UI-independent calculations, investigation rules and comparisons |
| src/modules | Workspace views and editors |
| src/reports | Report tables and export utilities |
| src/tests | Vitest suites |
| docs | Specification, methodology, data model, validation and development history |
| public/licenses | Notices bundled with the application |

Outfit is bundled locally through Fontsource under the [SIL Open Font License 1.1](public/licenses/Outfit.txt). Lucide icons carry [ISC and MIT notices](public/licenses/Lucide.txt). Equipment illustrations are drawn in [React SVG components](src/components/visual/Equipment.tsx).

## Screenshots from the original design

The [portfolio gallery](docs/screenshots/) is reserved for a separate screenshot session.
