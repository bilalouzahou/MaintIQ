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
  ["/reliability", "Initial RPN → reassessed RPN"],
  ["/energy", "Power reduction"],
  ["/studio?mode=reports", "Reports and exports"],
])("Focused view %s renders stored data", (path, label) => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <Shell />
    </MemoryRouter>,
  );
  expect(html).toContain(label);
  if (path === "/energy") {
    expect(html.match(/Saved plan estimate/g)).toHaveLength(2);
    expect(html).toContain("<details><summary>Compare all loads");
  }
  if (path === "/reliability") {
    expect(html).not.toContain("Occupational hazards");
    expect(html).toContain("Review severity 9–10 first");
  }
  if (path.startsWith("/studio")) {
    expect(html).toContain("Simulated pump history");
    expect(html.match(/Before · Jan–Jun → After · Jul–Dec/g)).toHaveLength(4);
    expect(html).toContain("Model assumptions, formulas and limitations");
    expect(html).toContain("Reports and exports");
    expect(html).not.toMatch(/<details[^>]* open/);
    expect(html).not.toContain("Executive summary");
  }
  if (path === "/studio") expect(html).not.toContain("Power reduction");
  expect(html).not.toContain(
    "Engineering Portfolio Prototype — Simulated Data",
  );
  expect(html.match(/<nav[^]*?<\/nav>/)?.[0].match(/<a /g)).toHaveLength(4);
  expect(html).not.toMatch(/NaN|Infinity/);
});
