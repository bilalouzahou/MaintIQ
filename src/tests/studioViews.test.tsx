import { test, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { renderToStaticMarkup } from "react-dom/server";
import { Studio } from "../modules/studio/Studio";
test.each([
  ["PMP-001", 0, "Evidence map"],
  ["CMP-001", 1, "Rule findings"],
  ["LAT-001", 2, "Initial → reassessed"],
  ["PMP-001", 3, "Create an investigation"],
  ["PMP-001", 4, "Lower mean vibration"],
  ["CMP-001", 4, "A modelled option"],
  ["LAT-001", 4, "The reviewed matrix"],
] as const)("Studio renders %s tab %s from shared data", (id, tab, label) => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={["/studio?asset=" + id + "&tab=" + tab]}>
      <Studio />
    </MemoryRouter>,
  );
  expect(html).toContain(label);
  expect(html).toContain(id);
  expect(html).not.toMatch(/NaN|Infinity/);
});
