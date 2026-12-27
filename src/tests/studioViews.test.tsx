import { test, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { renderToStaticMarkup } from "react-dom/server";
import { Shell } from "../components/layout/Shell";
test.each([
  ["/", "Equipment inspector"],
  ["/reliability", "Failure causes"],
  ["/energy", "Monthly consumption"],
  ["/studio", "Lower mean vibration"],
  ["/studio?mode=maintenance", "New investigation"],
  ["/studio?mode=reliability&asset=CMP-001", "Initial → reassessed"],
  ["/studio?mode=energy&asset=CMP-001", "Save scenario"],
  ["/studio?mode=reports", "Report type"],
])("Focused view %s renders stored data", (path, label) => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <Shell />
    </MemoryRouter>,
  );
  expect(html).toContain(label);
  expect(html.match(/<nav[^]*?<\/nav>/)?.[0].match(/<a /g)).toHaveLength(4);
  expect(html).not.toMatch(/NaN|Infinity/);
});
