# IndustrialOps — Phase 4: Energy Efficiency & Environmental Sustainability

## 1. Project context

Continue developing the existing IndustrialOps engineering portfolio application.

Before implementation, read:

- AGENTS.md
- docs/PROJECT_SPECIFICATION.md
- docs/prompts/PHASE_01_FOUNDATION.md
- docs/prompts/PHASE_01_REDESIGN.md
- docs/prompts/PHASE_02_RELIABILITY.md
- docs/prompts/PHASE_03_HSE_FMEA.md
- Existing architecture, data model and engineering methodology documentation.

Inspect the current source code, synthetic dataset, calculation utilities, application state, persistence and automated tests.

Verify the existing Phase 3 implementation before extending the application.

Preserve the industrial engineering workstation architecture.

Final UI/UX refinement will be performed after all engineering functionality is complete.

## 2. Phase objectives

Implement the complete Energy & Environment workspace.

The objective is to demonstrate practical knowledge of:

- Industrial energy management.
- Mechanical equipment energy performance.
- Electrical energy consumption.
- Energy efficiency.
- Environmental sustainability.
- Electricity-related carbon emission estimation.
- Engineering economics.
- Industrial continuous improvement.

Connect energy and environmental performance to the existing equipment, maintenance, reliability and safety records.

Do not create additional primary navigation items.

## 3. Architecture requirements

- Reuse existing TypeScript data models.
- Reuse existing engineering calculation utilities.
- Maintain strict TypeScript typing.
- Keep calculations independent of React components.
- Preserve shared application state and local persistence.
- Use existing asset identifiers.
- Avoid duplicated datasets.
- Validate all engineering inputs.
- Preserve previously implemented functionality.
- Keep presentation components independent of engineering logic.

## 4. Energy & Environment workspace

Create contextual tabs or integrated views for:

- Energy performance.
- Carbon emissions.
- Efficiency analysis.
- Improvement opportunities.

Do not create four independent primary navigation pages.

Use compact engineering indicators, technical charts, equipment comparisons and interactive calculation panels.

Display:

- Total estimated electricity consumption.
- Estimated electricity cost.
- Estimated electricity-related carbon emissions.
- Highest energy-consuming equipment.
- Potential annual energy savings.
- Potential annual financial savings.
- Potential avoided emissions.

All indicators must derive from the stored dataset.

Clearly distinguish historical consumption estimates from potential future savings.

## 5. Energy monitoring

Implement equipment-level energy analysis.

Each energy record should include:

- Unique identifier.
- Associated asset.
- Observation period.
- Rated electrical input power in kW, where applicable.
- Estimated load factor.
- Operating hours.
- Estimated energy consumption in kWh.
- Electricity tariff.
- Estimated electricity cost.
- Data source.
- Estimation assumptions.

Calculate:

Energy consumption (kWh) = Electrical power (kW) × Load factor × Operating hours.

Electricity cost = Energy consumption × Electricity tariff.

Validate load factors between 0 and 1.

Validate operating hours against the duration of the applicable observation period.

Reject negative or physically invalid inputs.

Distinguish electrical input power from mechanical shaft output power.

If an asset specification represents mechanical output power, account for motor efficiency before estimating electrical consumption, or clearly document the simplifying assumption.

Do not treat rated mechanical power as measured electrical input power.

Clearly label estimated consumption and simulated measurements.

Do not claim real electricity meter integration.

## 6. Energy performance analysis

Include:

- Monthly energy consumption trends.
- Equipment-level energy comparisons.
- Facility-level energy comparisons.
- Electricity cost trends.
- Energy consumption distribution by equipment category.
- Highest energy-consuming equipment.
- Energy consumption Pareto analysis.
- Operating hours and load factor comparisons.

Provide functional filters for:

- Facility.
- Equipment category.
- Individual asset.
- Observation period.

Allow users to create and edit energy records.

Prevent accidental duplicate or overlapping records that would double-count energy consumption.

Ensure all applicable calculations and charts update when records change.

Use appropriate engineering units:

- kW for power.
- kWh, MWh or GWh for energy.
- Hours for operating duration.
- Percentages for load factors.

Do not confuse power with energy.

## 7. Carbon emission estimation

Implement electricity-related greenhouse gas emission estimation.

Calculate:

Estimated CO₂e emissions (kg) = Electricity consumption (kWh) × Emission factor (kg CO₂e/kWh).

Use the existing configurable emission factor from Settings.

Allow the user to document:

- Emission factor value.
- Unit.
- Source.
- Reference year.
- Geographic applicability.
- Assumptions.

Clearly identify the default emission factor as a synthetic demonstration assumption.

Include:

- Monthly estimated emission trends.
- Emissions by equipment.
- Emissions by facility.
- Emissions by equipment category.
- Highest emission-contributing equipment.
- Estimated avoided emissions from improvement scenarios.

Use kilograms or tonnes of CO₂e as appropriate.

Explain that this simplified calculation represents estimated electricity-related indirect emissions and not a complete organizational greenhouse gas inventory.

Do not claim actual CERN emissions, official environmental reporting, regulatory compliance or certified carbon accounting.

## 8. Interactive energy efficiency analysis

Create an interactive engineering scenario comparison tool.

Allow the user to select an existing asset and configure:

### Baseline scenario

- Electrical input power.
- Load factor.
- Annual operating hours.
- Annual energy consumption.
- Electricity tariff.
- Emission factor.
- Relevant operating assumptions.

### Improved scenario

- Improved electrical input power.
- Improved load factor.
- Improved operating hours.
- Implementation cost.
- Additional annual operating costs or savings, where applicable.
- Description of the proposed intervention.

Calculate:

Annual energy savings = Baseline annual energy consumption − Improved annual energy consumption.

Energy reduction (%) = Annual energy savings / Baseline annual energy consumption × 100.

Annual electricity cost savings = Annual energy savings × Electricity tariff.

Estimated avoided emissions = Annual energy savings × Emission factor.

Annual net financial savings = Electricity cost savings + Other annual savings − Additional annual operating costs.

Simple payback period = Implementation cost / Annual net financial savings.

Handle zero baseline consumption and non-positive financial savings correctly.

If the improved scenario consumes more energy, display the increase instead of incorrectly presenting it as a saving.

Provide:

- Interactive scenario controls.
- Baseline versus improved consumption charts.
- Annual financial comparison.
- Emission comparison.
- Simple payback visualization.
- Calculation details.
- Scenario assumptions.
- Save, edit and delete scenario functionality.

Distinguish proposed, implemented and verified improvement scenarios.

Do not count hypothetical savings as achieved savings.

## 