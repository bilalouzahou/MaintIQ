# IndustrialOps — Development Instructions

## Project purpose

IndustrialOps is a local-first industrial engineering portfolio application combining mechanical engineering, asset reliability, maintenance management, occupational safety and environmental sustainability.

## Development rules

- Read `docs/PROJECT_SPECIFICATION.md` before implementing features.
- Follow the current development phase in `docs/prompts/`.
- Do not implement future phases unless explicitly requested.
- Use modular, maintainable and strictly typed TypeScript code.
- Prioritize engineering correctness over decorative functionality.
- Keep engineering calculations independent of UI components.
- Derive indicators from stored data rather than hardcoded values.
- Clearly identify synthetic data and engineering assumptions.
- Validate inputs and handle calculation edge cases.
- Write automated tests for engineering calculations.
- Run type checking, linting, tests and build verification after implementation.
- Maintain accurate project documentation.
- Never claim unexecuted tests have passed.
- Do not deploy the application.
- Do not introduce unnecessary external services.
- Do not push changes to GitHub without explicit permission.

## Project objectives

The final application must be suitable for presentation on GitHub, a professional CV and LinkedIn.

The source code should demonstrate both software development competence and industrial engineering knowledge.
## Workstation typography

- Import @fontsource-variable/outfit locally in src/main.tsx. Use the shared --font-sans token in src/style.css. Fontsource registers Outfit as "Outfit Variable". Never use external font services.
- Inherit Outfit in both themes and every workspace, including controls, dialogs, tables, SVG text, Recharts labels and tooltips. Avoid component font overrides, font-mono, custom tracking and synthetic bold.
- Use proportional numerals by default for indicators, measurements, identifiers and dates. Limit tabular numerals to aligned columns such as tables and log timestamps. Verify computed styles and local font loading after typography changes.
- Use sentence case, normal tracking and standard capitalization for acronyms, identifiers and SI units. Keep the number and unit together with the unit styled using .unit. Use .asset-id for equipment references.
- Reuse the shared size tokens. Brand is 22px/650, title 27px/600, section 17px/600, panel 15px/600, body 14px/400 and secondary labels 12–13px/400–500.
- Use 28px/600 for primary indicators, 20–22px/500–600 for measurements, 15px/500 for units, 14px/500 for asset IDs and 13px/500 for schematic annotations. Verify legibility and wrapping in both themes.
