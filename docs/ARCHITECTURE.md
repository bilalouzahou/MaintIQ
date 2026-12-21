# Architecture

## Reporting and portability

The Reports tab uses the same route, equipment selector and investigation links as the other Studio tools. Workspace links supply an initial report type. The pure builder in `src/reports/report.ts` resolves one asset and composes typed tables from the existing engineering functions. The investigation adapter resolves study context, saved proposals, comparable history, safety holds and forecasts. Report configuration is temporary. No calculated tables are persisted.

React renders the tables once for screen and browser printing. Print rules hide surrounding navigation and controls, preserve the report text and allow long tables to paginate. Browser PDF output keeps generation local. The CSV adapter consumes the same table values before display rounding. Object URLs are released after downloads.

Settings invokes the store's version 4 backup and restore operations. Import validates before confirmation and writes one complete localStorage value before publishing to Zustand. This ordering preserves the current session on quota failure. The existing startup migration path remains separate from explicit imports.

- `src/app` defines central defaults, calendar and grouped route metadata. Hash routing supports local navigation without server rewrites.
- `src/components` contains the responsive shell, chart primitives and a locally maintained Button with Radix Slot and class variance support.
- `src/models` derives TypeScript types from runtime Zod schemas.
- `src/data` builds deterministic records. The same seed powers initialization and confirmed reset.
- `src/store` reads a versioned JSON envelope under the industrialops key. Invalid JSON, incompatible versions or rejected relationships trigger reseeding with a visible warning. A failed write leaves state usable in memory. Reset preserves preferences. No cross-tab synchronization is provided.
- `src/engineering` contains UI-independent scalar functions. The dashboard summary module joins and filters records before aggregation. Settings changes rebuild the summary on render.
- `src/tests` contains Vitest suites. Run all checks from the repository root.

The direct rollup development alias and matching npm override select @rollup/wasm-node for Vite and the lockfile because Windows Application Control rejected the native binary on the development machine. Vite groups chart, validation and framework dependencies separately. Fonts are bundled locally.

## Workstation revision

The six workspaces and Settings in `src/app/navigation.ts` supply the bottom navigation and route metadata. Operations Center retains the dashboard module directory. Dashboard owns the filter scope and independent inspection selection. Schematic binds seven drawing positions to stored asset identifiers. Inspector renders the selected asset and its measurement history. Logs combines completed work orders, inspections and incident records in reverse date order. Trends reuses the original Recharts components.

The reference installation includes equipment from several facilities. Dimming maintains the drawing context when a filter excludes a station. Other equipment remains selectable from a disclosure underneath the diagram. The reservoir is illustrative and carries no asset status. Asset Explorer and Reliability Lab share editors and tables in src/modules/workstation. Both use the same validated Zustand commit operation as their persistence boundary. The version 3 envelope retains version 2 preferences and replaces the previously read-only seed with the new demonstration histories. The reliability module under src/engineering supplies pooled analysis to both Reliability Lab and Operations Center, plus recurrence, thresholds, Pareto groups and the fixed pump comparison. All views derive results on demand.

## Phase 3

Version 4 retains version 3 editable records and preferences, replacing only the seven previously read-only safety and FMEA tables. Version 2 carries preferences forward. The safety seed extends the asset inventory in src/data/safety.ts. Safety and FMEA reuse workstation editors and the single validated store commit. An assessment saves controls and both ratings together. A failure analysis and its recommendation also save or delete together. The engineering/safety module derives inspection outcomes, deadlines, active risk, RPN and overview metrics on demand.

## Phase 4

Energy and Scenarios reuse workstation controls and the existing monthly exposure editor. The sustainability module calculates estimates, group totals, design points, annual comparisons and portfolio potential. Operations Center shares the same estimate and proposal selection functions. Saved scenarios use the existing validated store. No new service or storage key is required.

## Phase 5

Engineering Studio uses the existing hash route and workstation components. Studio selects the equipment and investigation via query parameters. Bridge connects filtered workspaces and individual record rows to the evidence map. Source links restore the equipment and relevant tab. The diagram represents membership by equipment ID. Explicit relationships such as orderId, hazardId and action source remain on the inspected records.

The pure engineering/studio module joins source tables, applies deterministic rules and resolves Phase 4 duties. engineering/decision compares matched periods, rates proposals and derives study conclusions. Shared reliability helpers provide the same half-year comparison to Studio and Reliability Lab. Evidence, Comparison and Workflow present these results and pass edits through the common Zod and Zustand boundary. The React views store no copies of source records. The case definitions supply questions, proposed actions and assumptions only. The existing version 4 envelope accepts earlier saves with no investigations.
