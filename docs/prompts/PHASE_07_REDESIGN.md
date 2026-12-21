# 27. Mandatory Visual Experience and Futuristic Design Amendment

This amendment supersedes conflicting visual design and typography instructions in the previous Phase 7 specification.

## 27.1 Global visual direction

IndustrialOps must become a visually distinctive, futuristic industrial engineering application.

The redesign applies to every workspace, subpage, tab, form, analytical view and case study, not only Operations Center.

Combine:

- Futuristic industrial technology.
- Premium engineering software.
- Digital twin inspired visualizations.
- Interactive technical illustrations.
- Modern graphical analytics.
- Purposeful motion design.
- Graphite and industrial orange branding.
- Bottom navigation.
- Complete light and dark themes.

Avoid generic SaaS dashboards, text-heavy layouts, repetitive cards and excessive numerical displays.

Do not make the application resemble a science-fiction game or an exaggerated futuristic HUD.

## 27.2 Visual-first information architecture

Prioritize visual communication over long textual explanations.

Where technically appropriate, replace text-heavy presentation with:

- Interactive engineering diagrams.
- Equipment illustrations.
- Technical infographics.
- Graphical condition indicators.
- Interactive charts.
- Process flow visualizations.
- Relationship diagrams.
- Before-and-after comparisons.
- Engineering timelines.
- Visual maintenance schedules.
- Graphical risk assessments.
- Energy flow diagrams.

Keep essential engineering values visible.

Move secondary information into contextual inspectors, expandable sections, tooltips, detail drawers and structured tables.

Never remove required engineering information or existing functionality.

Every major analytical workspace should contain meaningful graphical elements related to its engineering purpose.

Do not add meaningless charts merely to fill space.

## 27.3 Futuristic typography

Replace the previously proposed Inter typography with Space Grotesk.

Use locally bundled font assets with appropriate licensing.

Apply Space Grotesk consistently throughout the entire application, including:

- Branding.
- Titles.
- Body text.
- Small labels.
- Numbers.
- Engineering units.
- Equipment identifiers.
- Dates.
- Tables.
- Charts.
- SVG diagrams.
- Tooltips.
- Forms.
- Dialogs.
- Navigation.

Use tabular numerals where numerical alignment is required.

Avoid robotic monospace fonts, excessive uppercase text and overly condensed typography.

Verify actual computed font styles rather than changing headings alone.

## 27.4 Technical illustration system

Develop a reusable original industrial equipment illustration library.

Include illustrations for existing asset categories, such as:

- Centrifugal pumps.
- Electric motors.
- Compressors.
- Heat exchangers.
- Chillers.
- Industrial fans.
- Reservoirs.
- Lathes.
- Mechanical transmission systems.

Use detailed but lightweight SVG illustrations with consistent visual styling.

Consider restrained isometric and axonometric perspectives to provide a three-dimensional appearance without introducing a 3D rendering engine.

Illustrations should adapt to light and dark themes.

Use actual equipment records to determine displayed status, selection and measurements.

Do not use unrelated stock images.

Do not imply that generic equipment illustrations are exact manufacturer models.

## 27.5 Motion design system

Implement purposeful, lightweight animations using CSS, SVG and existing frontend capabilities.

Include where appropriate:

- Animated fluid circulation.
- Animated energy flow.
- Rotating equipment components.
- Subtle equipment status transitions.
- Interactive diagram highlighting.
- Smooth chart transitions.
- Expandable relationship diagrams.
- Contextual panel transitions.
- Navigation selection animations.
- Smooth baseline-versus-improved comparisons.

Equipment motion must respect the represented simulated operating state.

Stopped or maintenance equipment must not appear operational.

Do not present animations as real-time industrial telemetry.

Respect reduced-motion preferences.

Avoid distracting continuous animations, flashing indicators, excessive glow effects and unnecessary animation libraries.

## 27.6 Workspace-specific visual requirements

### Operations Center

Create an interactive industrial system visualization with animated process paths, technical equipment illustrations, compact engineering indicators and contextual equipment inspection.

### Asset Explorer

Create a visually engaging equipment gallery and equipment investigation workspace with technical illustrations, graphical condition indicators and contextual engineering records.

### Reliability Lab

Use failure timelines, condition monitoring graphics, maintenance schedule visualizations, reliability comparisons and professional FMEA worksheets.

### Safety & Risk

Use interactive risk matrices, graphical hazard assessments, visual hierarchy of controls, incident investigation diagrams and corrective action progress indicators.

### Energy & Environment

Use energy flow visualizations, equipment efficiency illustrations, graphical energy comparisons and interactive baseline-versus-improved scenarios.

Only introduce quantitative flow diagrams when supported by existing engineering data.

### Engineering Studio

Create an investigation-centered visual workspace with interactive equipment relationship diagrams, graphical engineering findings, intervention comparisons, prioritization visualizations and illustrated engineering case studies.

### Settings and reporting

Maintain the same futuristic design language while prioritizing clarity and usability.

Keep exported technical reports professional and readable rather than excessively futuristic.

## 27.7 Design consistency

Do not concentrate visual development exclusively on the landing page.

Review every existing workspace and subview.

No module should retain the appearance of an unstyled administrative dashboard.

Maintain consistent typography, colors, spacing, iconography, motion behavior and component styling.

Allow each engineering domain to have a distinctive visual composition appropriate to its purpose.

## 27.8 Functional preservation

Preserve all engineering calculations, datasets, workflows, validation, persistence, reporting and export capabilities.

Do not fabricate graphical data.

Do not replace working engineering functionality with decorative mockups.

Do not introduce actual digital twin simulation, live industrial connectivity, external APIs or cloud services.

Keep all required assets bundled locally.

Do not deploy the application or push to GitHub.

Continue implementing Phase 7 incrementally according to the approved subphase sequence.

## Phase 7 progress (latest user brief overrides typography)

- [x] Shared graphics, floating dock, Outfit
- [x] Operations and Explorer
- [x] Reliability and Safety
- [x] Energy and Studio
- [x] Settings and reports
- [x] Typecheck, lint, 101 tests, build and Chrome review (27 tabs, both themes, 1440 and 390 px)
