# Project: IndustrialOps — Integrated Asset Reliability, Safety & Sustainability Platform

## 1. Project overview

Build a modern, professional, interactive web application for integrated industrial equipment reliability, maintenance management, occupational health and safety, and environmental sustainability.

The temporary project name is **IndustrialOps**. Make the application name configurable so it can be easily changed later.

The platform should simulate the management of a complex industrial or scientific technical facility containing mechanical equipment such as pumps, compressors, electric motors, ventilation systems, cooling systems, heat exchangers and production machinery.

The objective is to demonstrate the intersection of three engineering disciplines:

- Mechanical Engineering
- Information Technologies
- Health, Safety, Environment & Sustainability (HSE)

This is an industrial engineering portfolio project intended for academic and professional presentation on a CV and LinkedIn. It is not a commercial product and does not require production deployment.

The application should function locally, contain realistic synthetic industrial data, and demonstrate meaningful engineering calculations and decision-support capabilities.

It must not be a generic management dashboard. It should be an integrated engineering analysis platform.

## 2. Technical requirements

Use a modern, maintainable and relatively simple technology stack.

Preferred technologies:

- React with TypeScript
- Vite
- Tailwind CSS
- shadcn/ui components
- Lucide icons
- Recharts for data visualization
- Local storage or a lightweight local database for persistence

Avoid unnecessary technical complexity.

Do not implement:

- Subscription plans
- Payment systems
- Landing pages or marketing pages
- Multi-tenant architecture
- Complex authentication
- External paid APIs
- Cloud deployment infrastructure
- Artificial intelligence features that are not necessary for the engineering functionality

The application must work locally without requiring external services.

Organize the code into reusable components, modules, data models, engineering calculation utilities and shared services.

## 3. Workstation design

Use a desktop-first industrial engineering workstation with a compact expandable icon rail, slim top bar, explicit simulation indicator and fixed reference date. Default to graphite and charcoal surfaces with cyan instrumentation, thin borders and a subtle grid behind process drawings. Offer a readable light theme and preserve saved preferences. Use locally bundled Inter throughout, with proportional numerals by default and tabular figures only for aligned columns, green for normal, amber for watch and red for critical conditions. Pair condition colors with text. Support keyboard selection, narrow layouts and visible focus indicators.

## 4. Workspace navigation

Use six engineering workspaces plus Settings. Organize related tools as contextual panels or tabs within each workspace. This revision supersedes the earlier sidebar and KPI card layout in the original Phase 1 prompt.

| Workspace | Scope |
|---|---|
| Operations Center | System view, condition inspector, events, maintenance, alerts, trends and assets requiring attention |
| Asset Explorer | Registry, selection, specifications, simulated measurements, history, safety and energy |
| Reliability Lab | Reliability indicators, failure and Pareto analysis, FMEA / AMDEC, maintenance planning and work orders |
| Safety & Risk | Hazard register, risk matrix, hierarchy of controls, investigations, inspections and actions |
| Energy & Environment | Consumption, tariffs, emissions, efficiency scenarios and payback |
| Engineering Studio | Integrated analysis, recommendations, case studies and reporting |
| Settings | Configuration, thresholds, methodology and demonstration data |

Phase 1 implements Operations Center and Settings. The other workspaces describe planned features without workflow controls. The later engineering sections define the long-term scope of these workspaces.

## 5. Operations Center

Use a compact status strip for observed availability, operational and critical equipment, active alerts, estimated energy and high or critical hazards. Show supporting indicators in contextual panels. The main React SVG depicts a simplified synthetic cooling loop and utility equipment. Selectable equipment must resolve to stored IDs. The reservoir provides process context only. Arrows represent design direction. The drawing has no live connection or certified P&ID status.

Selection updates an inspector with rated power, operating status, condition, simulated measurement trends, tasks and hazards. Include an engineering event log, critical asset list and maintenance timeline. Support facility, category, individual equipment and period filters. Present compact units with underlying values available for inspection.
Display key performance indicators including:

- Total registered assets
- Operational equipment
- Equipment under maintenance
- Critical equipment
- Overall equipment availability
- Mean Time Between Failures (MTBF)
- Mean Time To Repair (MTTR)
- Overdue maintenance tasks
- High-risk hazards
- Open safety incidents
- Pending corrective actions
- Total energy consumption
- Estimated carbon emissions
- Potential energy savings

Include interactive visualizations:

- Equipment condition distribution
- Maintenance activity trends
- Equipment downtime trends
- Safety risk distribution
- Monthly energy consumption
- Carbon emission trends
- Critical alerts
- Upcoming maintenance activities

Allow users to filter information by facility, equipment category and time period.

All Operations Center indicators must be derived from the underlying data rather than hardcoded values.

## 6. Module A — Asset Reliability & Maintenance Management

This module should demonstrate mechanical engineering, maintenance engineering and industrial reliability concepts.

### A1. Asset registry

Create a centralized equipment database.

Each asset should include:

- Asset ID
- Equipment name
- Equipment category
- Manufacturer
- Model
- Installation date
- Facility and location
- Technical specifications
- Rated power
- Operating hours
- Operating status
- Criticality level
- Maintenance history
- Failure history
- Next maintenance date
- Associated safety risks
- Energy consumption records

Allow users to create, edit, delete, search and filter assets.

Create a detailed asset profile with tabs for technical specifications, maintenance history, reliability, safety and energy performance.

### A2. Equipment monitoring

Display simulated equipment operating parameters, depending on equipment type:

- Temperature
- Vibration
- Operating hours
- Pressure
- Electrical power
- Equipment condition

Use historical synthetic measurements rather than claiming to receive real sensor data.

Allow users to identify values outside configurable operating thresholds.

Clearly label all measurements as simulated.

### A3. Preventive maintenance

Implement a maintenance scheduling system.

Include:

- Preventive maintenance tasks
- Corrective maintenance tasks
- Maintenance frequency
- Assigned technician
- Estimated duration
- Priority
- Maintenance calendar
- Overdue task alerts
- Maintenance history

### A4. Work order management

Allow users to create and manage maintenance work orders.

Include:

- Work order ID
- Associated asset
- Maintenance type
- Problem description
- Priority
- Assigned technician
- Start and completion dates
- Downtime
- Maintenance cost
- Status
- Resolution notes

Support statuses such as pending, planned, in progress and completed.

### A5. Reliability engineering

Implement actual engineering calculations.

**Mean Time Between Failures (MTBF)**

MTBF = Total operating time / Number of failures

**Mean Time To Repair (MTTR)**

MTTR = Total repair time / Number of repairs

**Observed equipment availability**

Availability (%) = Uptime / (Uptime + Downtime) × 100

**Estimated inherent availability**

Availability (%) = MTBF / (MTBF + MTTR) × 100

Clearly distinguish observed availability from estimated inherent availability.

Include:

- Reliability KPI cards
- Failure frequency analysis
- Downtime analysis
- Maintenance cost analysis
- Pareto analysis of failure causes
- Equipment reliability comparison
- Historical reliability trends

Handle missing data, zero failures and division-by-zero conditions correctly.

Display calculation formulas, units, assumptions and data sources.

### A6. FMEA / AMDEC

Implement a complete interactive Failure Mode and Effects Analysis tool.

Each analysis should include:

- Associated equipment
- Equipment function
- Failure mode
- Failure cause
- Failure effect
- Existing controls
- Severity score (1–10)
- Occurrence score (1–10)
- Detection score (1–10)
- Risk Priority Number (RPN)
- Recommended corrective action
- Responsible person
- Action status
- Revised severity, occurrence and detection scores
- Residual RPN

Calculate:

RPN = Severity × Occurrence × Detection

Provide configurable prioritization thresholds and explain that RPN alone does not determine risk acceptability.

Include before-and-after comparisons and visualizations of failure priorities.

## 7. Module B — Health, Safety & Environment Management

This module should demonstrate occupational safety, industrial risk assessment and preventive engineering.

### B1. HSE dashboard

Display:

- Total identified hazards
- Critical and high-risk hazards
- Open incidents
- Near-miss reports
- Completed safety inspections
- Overdue corrective actions
- Initial versus residual risk distribution

### B2. Hazard register

Create a centralized industrial hazard database.

Hazard categories should include:

- Mechanical hazards
- Electrical hazards
- Thermal hazards
- Chemical hazards
- Ergonomic hazards
- Fire hazards
- Pressure-related hazards
- Environmental hazards

Each hazard should include:

- Hazard ID
- Description
- Location
- Associated equipment
- Exposed personnel
- Potential consequences
- Existing control measures
- Risk assessment
- Responsible person
- Review date

### B3. Interactive 5×5 risk matrix

Implement a risk assessment system based on:

Risk Score = Likelihood × Severity

Use likelihood and severity scales from 1 to 5.

Create an interactive color-coded risk matrix.

Allow users to:

- Select likelihood and severity
- Calculate initial risk
- Define control measures
- Reassess residual risk
- Compare initial and residual risk
- Assign corrective actions
- View the risk position within the matrix

Risk classification thresholds should be configurable and clearly documented as demonstration assumptions.

### B4. Hierarchy of controls

Integrate the five levels of occupational risk control:

1. Elimination
2. Substitution
3. Engineering controls
4. Administrative controls
5. Personal protective equipment

Allow users to associate control measures with identified hazards.

### B5. Incident and near-miss management

Include:

- Incident reporting
- Near-miss reporting
- Incident classification
- Associated equipment
- Incident description
- Potential or actual consequences
- Root cause analysis
- Corrective and preventive actions
- Investigation status

Include a simple 5 Whys root cause analysis tool.

### B6. Safety inspections

Create customizable safety inspection checklists.

Support inspections covering:

- Machine guarding
- Mechanical equipment condition
- Emergency exits
- Fire protection
- Personal protective equipment
- Electrical safety
- Workplace housekeeping
- Equipment maintenance
- Energy isolation procedures

Calculate inspection compliance percentages and allow failed inspection items to generate corrective actions.

### B7. Corrective action management

Track corrective and preventive actions generated from hazards, incidents, inspections and equipment failures.

Include:

- Action description
- Source
- Priority
- Responsible person
- Deadline
- Status
- Completion evidence
- Effectiveness review

## 8. Module C — Energy & Sustainability Management

This module should demonstrate industrial energy efficiency and environmental performance analysis.

### C1. Energy monitoring

Track equipment energy consumption using simulated operating data.

Include:

- Equipment rated power in kW
- Estimated load factor
- Operating hours
- Energy consumption in kWh
- Electricity tariff
- Estimated operating cost

Calculate:

Energy consumption (kWh) = Power (kW) × Load factor × Operating hours

Energy cost = Energy consumption × Electricity tariff

Distinguish estimated consumption from measured consumption.

### C2. Carbon emission estimation

Calculate estimated electricity-related carbon emissions.

CO₂e emissions (kg) = Energy consumption (kWh) × Emission factor (kg CO₂e/kWh)

Allow users to configure the emission factor and document its source.

Do not claim that these estimates represent CERN's actual environmental footprint.

Include:

- Emissions by equipment
- Emissions by facility
- Monthly emission trends
- Energy-related emission comparisons

### C3. Energy efficiency analysis

Allow users to compare baseline and improved operating scenarios.

Include:

- Baseline energy consumption
- Improved energy consumption
- Annual energy savings
- Percentage energy reduction
- Estimated financial savings
- Estimated avoided emissions
- Implementation cost
- Simple payback period

Calculate:

Energy savings = Baseline consumption − Improved consumption

Energy reduction (%) = Energy savings / Baseline consumption × 100

Simple payback period = Investment cost / Annual financial savings

Provide interactive scenario controls and before-and-after charts.

### C4. Sustainability dashboard

Include:

- Total energy consumption
- Estimated carbon emissions
- Energy costs
- Highest energy-consuming equipment
- Energy-saving opportunities
- Estimated avoided emissions
- Sustainability improvement actions

## 9. Integrated Engineering Intelligence

This is the most important and distinctive feature of the application.

Connect maintenance, safety and sustainability data through shared equipment records.

Do not treat the modules as independent dashboards.

Create an Integrated Asset Analysis page where selecting an asset displays:

- Technical specifications
- Equipment condition
- Failure history
- Reliability indicators
- Maintenance requirements
- FMEA results
- Associated safety hazards
- Initial and residual risk
- Energy consumption
- Estimated carbon emissions
- Corrective actions
- Engineering recommendations

Implement transparent, rule-based recommendations rather than AI-generated predictions.

For example:

If a cooling pump has frequent failures, excessive vibration, increased energy consumption and an unresolved safety hazard, the system should highlight the combined engineering concerns and recommend further investigation.

Recommendations must be presented as simulated decision-support suggestions, not certified engineering or safety decisions.

## 10. Demonstration case studies

Create three detailed, interconnected industrial case studies using synthetic data.

### Case Study 1 — Cooling pump reliability improvement

Simulate a centrifugal cooling pump experiencing repeated failures, excessive vibration and increased energy consumption.

Demonstrate:

- MTBF and MTTR calculations
- Failure mode analysis
- Maintenance intervention
- Safety risk assessment
- Energy consumption comparison
- Before-and-after engineering results

### Case Study 2 — Compressor energy optimization

Simulate an industrial air compressor with inefficient operating conditions.

Demonstrate:

- Equipment energy analysis
- Operating cost calculation
- Energy-saving scenarios
- Estimated emission reductions
- Maintenance recommendations
- Simple investment payback analysis

### Case Study 3 — Mechanical equipment safety improvement

Simulate a rotating mechanical system with inadequate machine guarding.

Demonstrate:

- Hazard identification
- Initial risk assessment
- Hierarchy of controls
- Engineering control measures
- Residual risk assessment
- Corrective action tracking

Each case study should clearly identify its assumptions, input data, calculations and simulated results.

## 11. Engineering reports

Allow users to generate professional engineering reports containing:

- Executive summary
- Equipment specifications
- Reliability indicators
- Failure mode analysis
- Safety risk assessment
- Energy performance
- Recommended corrective actions
- Before-and-after comparisons
- Engineering conclusions
- Assumptions and limitations

Support printable reports and PDF export where practical.

Support CSV export for relevant tables.

## 12. Engineering methodology page

Create an educational and technical documentation view within Settings explaining the engineering principles implemented in the application.

Include:

- Preventive and corrective maintenance
- MTBF
- MTTR
- Equipment availability
- FMEA / AMDEC
- Pareto analysis
- Risk assessment matrices
- Hierarchy of controls
- Root cause analysis
- Energy consumption
- Carbon emission estimation
- Energy efficiency
- Simple payback period
- Continuous improvement

For each methodology, provide:

- Definition
- Purpose
- Formula, where applicable
- Units
- Example calculation
- Assumptions
- Limitations

This page should help demonstrate that the project is based on industrial engineering methodologies rather than only software development.

## 13. Synthetic demonstration dataset

Populate the application with realistic, interconnected synthetic data.

Include approximately:

- 20 industrial assets
- 40 maintenance work orders
- 30 equipment failure records
- 20 safety hazards
- 10 incident and near-miss reports
- 15 safety inspections
- 20 corrective actions
- 12 months of energy consumption records
- Several complete FMEA analyses

Use multiple simulated technical facilities, such as:

- Cooling and ventilation facility
- Mechanical workshop
- Utilities and compressed air facility
- Technical equipment facility

Ensure that data relationships and engineering calculations remain internally consistent.

Include a reset demonstration data function.

Clearly display a discreet "Engineering Portfolio Prototype — Simulated Data" label.

Do not use CERN branding or imply that the application was developed for, commissioned by or officially associated with CERN.

## 14. Quality and validation requirements

Ensure that:

- All engineering formulas are implemented correctly.
- Calculated indicators update when underlying data changes.
- Forms validate numerical inputs and required fields.
- Negative or physically invalid values are rejected.
- Units are consistent.
- Missing data is handled correctly.
- Data persists after refreshing the application.
- Charts reflect actual stored demonstration data.
- Navigation and filters work correctly.
- Engineering calculations have automated tests.
- No buttons or features are decorative placeholders.

Include manually verifiable calculation examples and automated tests for MTBF, MTTR, availability, RPN, risk scores, energy consumption, emission estimates and payback calculations.

## 15. Project documentation

Generate a professional README containing:

- Project overview
- Engineering objectives
- Technical architecture
- Technology stack
- Application modules
- Data model
- Engineering methodologies
- Calculation formulas
- Demonstration case studies
- Local installation instructions
- Testing instructions
- Screenshots section
- Assumptions and limitations
- Future improvement opportunities

Clearly identify the project as an academic engineering portfolio prototype.

## 16. Development strategy

Develop the application incrementally.

Phase 1: Application architecture, workstation navigation, design system, synthetic dataset, Operations Center and Settings.

Phase 2: Asset registry, maintenance management and reliability calculations.

Phase 3: FMEA, hazard management and interactive risk assessment.

Phase 4: Energy consumption and sustainability calculations.

Phase 5: Integrated asset analysis and interconnected case studies.

Phase 6: Reporting, testing, documentation and interface refinement.

Prioritize functional engineering calculations and integration over the number of pages.

Before implementing the application, present the proposed architecture, data models, component structure and development plan.

Then begin implementation in manageable phases.

The final result should be a polished, locally functional industrial engineering portfolio application that demonstrates mechanical engineering, industrial reliability, occupational safety, environmental sustainability and information technology skills.

