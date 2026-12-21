![MaintIQ — Maintenance with Intelligent Analysis](public/brand/maintiq.svg)

# MaintIQ

**Maintenance with Intelligent Analysis**

MaintIQ is a local-first industrial engineering portfolio project. It uses a shared equipment register to investigate how maintenance decisions affect reliability, worker exposure and electricity use.

**All engineering data is simulated.** The application has no connection to live industrial equipment. It is an educational prototype without commercial validation or safety certification.

## Engineering objectives

- Compare equipment performance over matching operating periods and distinguish repair time from total downtime.
- Trace a failure mode or hazard to controls, corrective work and evidence of effectiveness.
- Estimate the energy, emissions and financial implications of an intervention while keeping its assumptions visible.

The demonstration covers 20 assets across four facilities in 2025. The reference date is fixed at 31 December 2025. Start in **Engineering Studio → Case studies** to follow an investigation from source records to a recommendation.

## Six integrated workspaces

| Workspace | Engineering tasks |
| --- | --- |
| Operations Center | Filter the fleet, select equipment on the schematic and review simulated readings, events, alerts and maintenance priorities. |
| Asset Explorer | Search and edit equipment records, review specifications and inspect measurement limits and monthly operating logs. |
| Reliability Lab | Compare availability, rank failure causes by count, downtime or cost, review FMEA and plan maintenance and work orders. |
| Safety & Risk | Assess hazards on a 5 × 5 matrix, document controls, investigate incidents and follow inspection findings through corrective actions. |
| Energy & Environment | Compare monthly electricity estimates, tariffs and emissions, then evaluate annual efficiency scenarios. |
| Engineering Studio | Inspect linked evidence, compare interventions, review rule-based findings and prepare reports. |

Settings holds the theme, workspace name, scoring thresholds, electricity assumptions, methodology and data management controls.

## Three engineering case studies

These examples use the original [synthetic records](docs/DATA_MODEL.md). The studies recalculate when their source records change.

### Cooling pump reliability · PMP-001

Compare the six months before and after coupling realignment and seal replacement. Each period contains 2,700 operating hours. Failures fall from three to one, so MTBF rises from 900 to 2,700 hours. Mean sampled vibration falls from 8 to 2.5 mm/s. The comparison illustrates an association. Two short windows cannot establish causation.

### Compressed air efficiency · CMP-001

Compare a 110 kW compressor at load fractions of 0.87 and 0.62 over 5,526 hours. Assuming unchanged useful air delivery, the proposed duty saves an estimated 151,965 kWh per year. At €0.12/kWh, a €12,000 investment has a simple payback of about 0.66 years. The result depends on maintaining pressure, volume and service quality.

### Lathe guarding · LAT-001

Follow hazard HZ-5 from the initial assessment to the guard inspection and corrective action. The proposed controls reduce likelihood from 4 to 1 while severity remains 5. Review the verification evidence before treating the residual score of 5 as current. The score alone cannot establish safe operation.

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

- Select an asset and choose **Generate report**, or open **Engineering Studio → Reports**. Choose technical, reliability, safety, energy or integrated analysis.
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

## Screenshots

The [portfolio gallery](docs/screenshots/) is reserved for a separate screenshot session.
