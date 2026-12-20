import { z } from "zod";
export const quantity = z.number().nonnegative(),
  load = quantity.max(1);
const score = (max: number) => z.number().int().min(1).max(max);
export const riskScale = score(5),
  fmeaScale = score(10);
// null indicates unavailable. Inputs use hours, kW, kWh, EUR and kg CO₂e.
type Input = number | null | undefined;
function checked(
  inputs: Input[],
  compute: (...v: number[]) => number,
  schema = z.array(quantity),
) {
  const result = schema.safeParse(inputs);
  if (!result.success) return null;
  const value = compute(...result.data);
  return Number.isFinite(value) ? value : null;
}
// Operating exposure per failure or active repair hours per completed repair.
export function mtbf(hours: Input, count: Input) {
  return z.number().int().positive().safeParse(count).success
    ? checked([hours, count], (h, n) => h / n)
    : null;
}
export const mttr = mtbf;
// Observed uses all downtime. Inherent uses only mean active repair duration.
export const observed = (up: Input, down: Input) =>
  checked([up, down], (u, d) => 100 * (u / (u + d)));
export const inherent = observed;
export const risk = (l: Input, s: Input) =>
  checked([l, s], (a, b) => a * b, z.array(riskScale));
export const rpn = (s: Input, o: Input, d: Input) =>
  checked([s, o, d], (a, b, c) => a * b * c, z.array(fmeaScale));
export const levels = ["Low", "Moderate", "High", "Critical"] as const;
export function classify(value: number, starts: number[]) {
  return levels[starts.filter((x) => x <= value).length];
}
export const energy = (kw: Input, factor: Input, hours: Input) =>
  load.safeParse(factor).success
    ? checked([kw, factor, hours], (p, f, h) => p * f * h)
    : null;
export const cost = (kwh: Input, rate: Input) =>
  checked([kwh, rate], (e, r) => e * r);
export const emissions = cost;
// Negative savings indicate increased demand.
export const savings = (base: Input, next: Input) =>
  checked([base, next], (a, b) => a - b);
export const reduction = (base: Input, next: Input) =>
  checked([base, next], (a, b) => 100 * ((a - b) / a));
// Years, undefined without positive annual financial savings.
export const payback = (investment: Input, annual: Input) =>
  checked([investment, annual], (a, b) => a / b);
