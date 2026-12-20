# IndustrialOps — Phase 1: Application Foundation

Act as a senior full-stack software engineer with expertise in mechanical engineering, industrial reliability, maintenance management, occupational safety and environmental sustainability.

We are building an application temporarily named **IndustrialOps — Integrated Asset Reliability, Safety & Sustainability Platform**.

## 1. Project context

This is an academic and professional engineering portfolio project intended to demonstrate the intersection of:

- Mechanical Engineering
- Information Technology
- Industrial Reliability and Maintenance
- Occupational Health and Safety
- Energy Efficiency and Environmental Sustainability

The application will run locally on my computer, and its source code will be stored in a GitHub repository for presentation on my CV and LinkedIn.

It is not a commercial SaaS product.

Do not implement cloud deployment, authentication, subscription systems, payment systems, marketing pages, external APIs or unnecessary backend infrastructure.

The application must operate without external services after dependencies have been installed.

## 2. Development approach

We will develop the application incrementally in six phases:

1. Application architecture, design system, navigation, synthetic dataset and executive dashboard.
2. Asset registry, equipment monitoring, maintenance management and reliability analysis.
3. FMEA/AMDEC, occupational safety and industrial risk management.
4. Energy efficiency, carbon emissions and sustainability.
5. Integrated engineering intelligence and interconnected case studies.
6. Engineering reports, automated testing, documentation and final refinement.

For this task, implement **Phase 1 only**.

Do not attempt to implement all six phases at once.

## 3. Technology stack

Use:

- React
- TypeScript with strict mode
- Vite
- Tailwind CSS
- shadcn/ui
- Lucide React
- Recharts
- React Router
- Zustand
- Zod
- Vitest
- LocalStorage for persistence

Use stable, mutually compatible package versions.

Keep the architecture modular, maintainable and understandable for an engineering student.

## 4. Application architecture

Create a professional project structure similar to:

```text
industrialops/
├── public/
├── src/
│   ├── app/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── charts/
│   │   └── shared/
│   ├── modules/
│   │   ├── dashboard/
│   │   ├── assets/
│   │   ├── monitoring/
│   │   ├── maintenance/
│   │   ├── reliability/
│   │   ├── fmea/
│   │   ├── hse/
│   │   ├── sustainability/
│   │   ├── intelligence/
│   │   ├── reports/
│   │   ├── methodology/
│   │   └── settings/
│   ├── engineering/
│   ├── models/
│   ├── data/
│   ├── store/
│   ├── services/
│   ├── hooks/
│   ├── lib/
│   └── tests/
├── docs/
├── README.md
├── .gitignore
└── package.json
```

Separate presentation components, engineering calculations, data models, state management and persistence.

Make the application name configurable from a central configuration file.

## 5. UI/UX design

Create a premium, professional industrial engineering workspace inspired by modern enterprise engineering software.

Design requirements:

- Desktop-first responsive interface.
- Collapsible left sidebar.
- Professional top navigation bar.
- Light and dark mode with persistent theme preferences.
- Neutral slate and gray color palette.
- Blue as the primary accent color.
- Green for normal operating conditions.
- Amber for warnings.
- Red for critical conditions.
- Clear typography and visual hierarchy.
- Compact, readable engineering data tables.
- Consistent cards, charts, badges and spacing.
- Subtle transitions.
- Accessible keyboard navigation and readable contrast.

Avoid excessive gradients, glassmorphism, oversized headings, decorative illustrations and unnecessary animations.

The application should look like a serious engineering analysis platform rather than a generic SaaS template.

Display a discreet label:

"Engineering Portfolio Prototype — Simulated Data"

Do not use CERN branding or imply any official institutional affiliation.

## 6. Sidebar navigation

Implement the following navigation structure:

**Overview**
- Executive Dashboard

**Asset Reliability & Maintenance**
- Asset Registry
- Equipment Monitoring
- Maintenance Planning
- Work Orders
- Reliability Analysis
- FMEA / AMDEC

**Health & Safety**
- HSE Dashboard
- Hazard Register
- Risk Assessment
- Safety Inspections
- Incident Management
- Corrective Actions

**Environment & Sustainability**
- Sustainability Dashboard
- Energy Monitoring
- Carbon Emissions
- Energy Efficiency Analysis

**Engineering Intelligence**
- Integrated Asset Analysis
- Engineering Reports

**System**
- Engineering Methodology
- Settings

Create working routes for every page.

Fully implement the Executive Dashboard and basic Settings page during Phase 1.

For modules planned for later phases, display a consistent development-status page explaining the intended engineering functionality. Clearly identify these modules as not yet implemented.

Do not create fake functional controls.

## 7. Shared engineering data models

Create strongly typed TypeScript models for:

- Facility
- Asset
- EquipmentMeasurement
- MaintenanceTask
- WorkOrder
- FailureRecord
- FMEARecord
- Hazard
- RiskAssessment
- ControlMeasure
- Incident
- SafetyInspection
- CorrectiveAction
- EnergyRecord
- EfficiencyScenario
- ApplicationSettings

Use unique identifiers and meaningful relationships.

The Asset entity must be the central reference connecting maintenance, reliability, safety and energy records.

Define explicit units for engineering measurements.

Use ISO-formatted dates and timestamps.

Distinguish observed data, estimated values and simulated measurements.

Use Zod schemas to validate persisted data and engineering inputs.

## 8. Synthetic demonstration dataset

Create a deterministic, realistic and internally consistent synthetic dataset containing approximately:

- 4 technical facilities
- 20 industrial assets
- 40 maintenance work orders
- 30 equipment failure records
- 20 safety hazards
- 10 incident and near-miss reports
- 15 safety inspections
- 20 corrective actions
- 12 months of energy records for each asset
- Several FMEA records
- Historical equipment measurements

The four simulated facilities are:

1. Cooling and Ventilation Facility
2. Mechanical Workshop
3. Utilities and Compressed Air Facility
4. Technical Equipment Facility

Include centrifugal pumps, compressors, electric motors, ventilation systems, cooling systems, heat exchangers and rotating machinery.

Use consistent engineering identifiers such as PMP-001, CMP-001 and MTR-001.

Prepare interconnected records for three future case studies:

- Cooling pump reliability improvement.
- Compressor energy optimization.
- Mechanical equipment safety improvement.

Ensure all referenced asset and facility identifiers exist.

Use a clearly documented demonstration reference date and observation period so that maintenance deadlines and historical indicators remain reproducible.

Do not generate unrelated random values on every refresh.

## 9. Engineering calculation utilities

Implement independent, reusable and testable TypeScript functions for:

### Reliability

- MTBF = Total operating time / Number of failures.
- MTTR = Total active repair time / Number of completed repairs.
- Observed availability = Uptime / (Uptime + Downtime) × 100.
- Estimated inherent availability = MTBF / (MTBF + MTTR) × 100.

Distinguish active repair time from total downtime.

### FMEA

- RPN = Severity × Occurrence × Detection.

Validate all three scores as integers between 1 and 10.

### Occupational safety

- Risk score = Likelihood × Severity.

Validate likelihood and severity as integers between 1 and 5.

Use configurable demonstration thresholds:

- Low: 1–4.
- Moderate: 5–11.
- High: 12–19.
- Critical: 20–25.

Clearly document that risk scores alone do not establish risk acceptability.

### Energy and sustainability

- Estimated energy consumption = Power in kW × Load factor × Operating hours.
- Electricity cost = Energy consumption × Electricity tariff.
- Estimated CO₂e emissions = Energy consumption × Emission factor.
- Energy savings = Baseline consumption − Improved consumption.
- Energy reduction percentage = Energy savings / Baseline consumption × 100.
- Simple payback = Investment cost / Annual financial savings.

Use a load factor between 0 and 1.

Handle missing data, zero denominators, negative inputs and physically invalid values correctly.

Return explicit unavailable results for undefined indicators instead of misleading zeros, NaN or Infinity.

Document formulas, units, assumptions and limitations using concise code comments.

## 10. Executive Dashboard

Build a fully functional executive dashboard using the shared synthetic dataset.

Include calculated KPI cards for:

- Total registered assets.
- Operational equipment.
- Equipment under maintenance.
- Critical equipment.
- Observed equipment availability.
- MTBF.
- MTTR.
- Overdue maintenance tasks.
- High and critical safety hazards.
- Open safety incidents.
- Pending corrective actions.
- Total estimated energy consumption.
- Estimated electricity-related carbon emissions.
- Potential annual energy savings.

Include interactive charts for:

- Equipment condition distribution.
- Monthly maintenance activity.
- Monthly equipment downtime.
- Safety risk distribution.
- Monthly energy consumption.
- Monthly estimated carbon emissions.

Include sections for:

- Critical engineering alerts.
- Upcoming maintenance activities.
- Assets requiring engineering attention.

Provide functional filters for:

- Facility.
- Equipment category.
- Observation period.

Apply filters consistently to applicable records, KPIs and charts.

Calculate fleet-level reliability indicators using aggregated exposure and event counts rather than unweighted averages of individual asset indicators.

Do not hardcode dashboard statistics.

All displayed values must be derived from the stored dataset.

## 11. State management and persistence

Use Zustand with LocalStorage persistence.

Implement:

- Initial synthetic data loading.
- Persistent application settings.
- Persistent theme preferences.
- Shared engineering records.
- Dataset schema versioning.
- Safe recovery from invalid persisted data.
- Reset demonstration data functionality with confirmation.

Refreshing the application must not erase stored data.

## 12. Settings page

Implement a functional settings page allowing the user to:

- Change the application name.
- Change the theme.
- Configure the electricity tariff.
- Configure the electricity-related emission factor.
- Document the emission factor source.
- Configure risk classification thresholds.
- Configure FMEA prioritization thresholds.
- Reset the demonstration dataset.

Use clearly labeled synthetic default assumptions, such as:

- Currency: EUR.
- Electricity tariff: 0.12 EUR/kWh.
- Emission factor: 0.4 kg CO₂e/kWh.

These values are illustrative and must not be represented as official or measured industrial values.

Changes to settings must update the relevant dashboard calculations.

## 13. Automated testing

Use Vitest to implement automated tests for all engineering calculation utilities.

Include manually verifiable reference examples:

- MTBF: 2,400 / 6 = 400 hours.
- MTTR: 36 / 6 = 6 hours.
- Observed availability: 2,400 / 2,436 × 100 ≈ 98.52%.
- RPN: 8 × 6 × 5 = 240.
- Risk score: 4 × 5 = 20.
- Energy consumption: 75 × 0.85 × 6,000 = 382,500 kWh.
- Emissions: 382,500 × 0.4 = 153,000 kg CO₂e.
- Simple payback: 12,000 / 10,800 ≈ 1.11 years.

Also test:

- Zero failures.
- Zero completed repairs.
- Zero operating time.
- Invalid risk scores.
- Invalid load factors.
- Missing data.
- Negative numerical inputs.
- Zero financial savings.
- Dataset relationship integrity.

## 14. GitHub repository preparation

Prepare the project for local Git version control and future GitHub publication.

Include:

- Professional README.md.
- Appropriate .gitignore.
- Dependency lockfile.
- Clear npm scripts.
- docs/ARCHITECTURE.md.
- docs/ENGINEERING_METHODOLOGY.md.
- docs/DEVELOPMENT_ROADMAP.md.
- docs/DATA_MODEL.md.
- A screenshots directory for future application screenshots.

The README must explain:

- Project objectives.
- Engineering disciplines demonstrated.
- Technology stack.
- Application architecture.
- Current implementation status.
- Planned modules.
- Engineering formulas.
- Synthetic dataset.
- Local installation instructions.
- Testing instructions.
- Assumptions and limitations.

Do not include node_modules, generated build files, secrets or personal information in version control.

Do not deploy the application or create cloud infrastructure.

Do not push to a remote repository automatically.

## 15. Execution instructions

Before coding:

1. Inspect the current project directory.
2. Present a concise implementation plan.
3. Explain the main architectural decisions.
4. Identify potential engineering and technical limitations.

Then proceed directly with implementation.

Create the actual project files. Do not merely provide code snippets or a conceptual explanation.

Install the required dependencies.

Implement Phase 1 completely.

Run the available checks:

- TypeScript type checking.
- ESLint.
- Automated tests.
- Production build verification.

Fix errors before declaring the phase complete.

Inspect the running interface if browser access is available.

Do not claim that a test has passed unless it was actually executed successfully.

At the end, provide:

- Summary of implemented functionality.
- Final project structure.
- Local installation and execution commands.
- Actual testing and build results.
- Known limitations.
- Remaining work.
- Suggested Git commit message.
- Phase 2 implementation objectives.

Prioritize correctness, maintainability, professional visual quality and engineering credibility over unnecessary complexity.

Begin Phase 1 now.