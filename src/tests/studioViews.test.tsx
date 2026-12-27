import { test, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { renderToStaticMarkup } from "react-dom/server";
import { Shell } from "../components/layout/Shell";
test.each([
  ["/", "Equipment inspector"],
  ["/reliability", "Failure causes"],
  ["/energy", "Monthly consumption"],
  ["/studio", "Condition-based"],
  ["/studio", "Baseline MTBF"],
  ["/reliability", "Risk ·"],
  ["/energy", "Power reduction"],
  ["/studio?mode=reports", "Report type"],
])("Focused view %s renders stored data", (path, label) => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <Shell />
    </MemoryRouter>,
  );
  expect(html).toContain(label);
  if (path.includes("mode=reports")) {
    expect(html).toContain("Preview report");
    expect(html).toContain("Engineering summary");
    expect(html).not.toContain("Executive summary");
  }
  if (path === "/studio") expect(html).not.toContain("Power reduction");
  expect(html).not.toContain(
    "Engineering Portfolio Prototype — Simulated Data",
  );
  expect(html.match(/<nav[^]*?<\/nav>/)?.[0].match(/<a /g)).toHaveLength(4);
  expect(html).not.toMatch(/NaN|Infinity/);
});
