export const defaults = {
  name: "IndustrialOps",
  dark: true,
  tariff: 0.12,
  factor: 0.4,
  year: 2025,
  region: "Synthetic facility grid",
  basis: "Illustrative constant grid mix",
  source: "Illustrative portfolio assumption",
  risk: [5, 12, 20],
  fmea: [80, 150, 250],
};
export const asOf = "2025-12-31";
export const months = Array.from(
  { length: 12 },
  (_, i) => "2025-" + String(i + 1).padStart(2, "0"),
);
