<img src="public/brand/maintiq.svg" width="300" alt="MaintIQ">

# MaintIQ — Maintenance with Intelligent Analysis

MaintIQ is a local-first decision-support application for industrial maintenance, reliability and energy performance. Engineers can trace recurring failures to individual assets, identify major electricity loads and compare the cost of maintenance strategies.

**All industrial records are simulated.** The energy and maintenance scenarios are hypothetical. MaintIQ runs in the browser without a connection to plant equipment.

![Dark-mode Monitoring workspace showing the cooling loop, utility equipment and selected pump](docs/screenshots/01-monitoring-dark.png)

*Monitoring in dark mode · The cooling loop and equipment inspector show where PMP-001 sits in the process and how its vibration changed over the year.*

## Four workspaces

| Workspace | Engineering question | What to explore |
| --- | --- | --- |
| **Monitoring** | Which assets need attention? | Select equipment on the schematic to review operating status, measurements, alerts and maintenance tasks. |
| **Reliability** | Which failures have the greatest impact? | Review reliability indicators, rank causes by frequency, downtime or cost using Pareto analysis, and compare initial and reassessed risk scores in failure mode and effects analysis (FMEA/AMDEC). |
| **Energy** | Which loads offer the most scope for savings? | Compare monthly electricity consumption and test a power reduction at constant operating hours and useful output. |
| **Simulator** | When does an intervention pay off? | Compare corrective, preventive and condition-based maintenance using estimated repair downtime, intervention cost and first-year net benefit. |

<details>
<summary>View Monitoring in light mode, Reliability and Energy</summary>

**Monitoring · Light mode** — The same pump selection and measurements in the light theme.

![Monitoring in light mode with the primary cooling pump selected](docs/screenshots/02-monitoring-light.png)

**Reliability** — Monthly failures, a Pareto ranking of causes and four FMEA assessments.

![Reliability indicators, failure history, ranked causes and FMEA risk scores](docs/screenshots/03-reliability.png)

**Energy** — A 10% power reduction for chiller CHL-001 would save an estimated 79.63 MWh per year under the displayed assumptions.

![Chiller power reduction trial above the largest electrical loads and monthly consumption](docs/screenshots/04-energy.png)

</details>

## Cooling pump case study · PMP-001

On 30 June 2025, the simulated maintenance team realigned the pump coupling and replaced the seal. The pump ran for 2,700 hours in each six-month period, so the failure counts cover equal operating time.

| Indicator | Jan–Jun 2025 | Jul–Dec 2025 |
| --- | ---: | ---: |
| Failures | 3 | 1 |
| Mean time between failures (MTBF) | 900 h | 2,700 h |
| Mean time to repair (MTTR) | 6 h | 2 h |
| Observed availability | 99.12% | 99.85% |
| Mean sampled vibration | 8 mm/s | 2.5 mm/s |

The pump failed less often and took less time to repair in the second half of the year. With only four failures across both periods, the comparison cannot establish how much of the improvement came from the work.

**What if downtime costs three times as much?** The Simulator starts from the first six months of pump history. Raising the hourly loss from €500 to €1,500 increases the estimated first-year net benefit of preventive maintenance from €5,716 to €20,147. The assumed repair hours avoided stay the same.

<details>
<summary>Compare the two Simulator scenarios</summary>

**Default · €500 per hour** — Compare all three strategies against the same pump operating schedule.

![Default pump maintenance strategy comparison with preventive maintenance selected](docs/screenshots/05-simulator-default.png)

**Higher downtime cost · €1,500 per hour** — Only the hourly loss changes, isolating its effect on the financial comparison.

![Updated first-year benefits for the same strategies at a higher downtime cost](docs/screenshots/06-simulator-high-downtime-cost.png)

</details>

Observed availability includes all recorded downtime. The Simulator estimates inherent availability from MTBF and MTTR and accounts only for active repair time. Scenario changes leave historical records intact. See the [engineering methodology](docs/ENGINEERING_METHODOLOGY.md) for formulas, assumptions and worked examples.

## Run locally

Install Node.js 24 and npm. From the cloned repository directory, run

```sh
npm ci
npm run dev
```

Open the address printed by Vite, usually [http://127.0.0.1:3000/](http://127.0.0.1:3000/). Records and preferences stay in browser local storage. Use **Settings → Download JSON backup** before clearing site data or switching browsers.

## Technology and verification

React 19, strict TypeScript and Vite 7 power the application. React Router handles navigation, Zustand manages state and Zod validates records. The interface uses Tailwind CSS 4, Recharts, custom SVG equipment drawings, [Lucide icons](public/licenses/Lucide.txt) and locally bundled [Outfit](public/licenses/Outfit.txt).

Run the TypeScript, ESLint, Vitest and production build checks with

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

[Architecture](docs/ARCHITECTURE.md) · [Validation guide](docs/VALIDATION.md)
