import { inherent, energy, cost, savings, quantity } from "./index";
import { z } from "zod";

const hours = quantity.max(8760);
const percent = quantity.max(100);
const money = quantity.max(1e9);
const reliabilityInputs = z.object({
  mtbf: quantity.min(0.01).max(1e7),
  mttr: hours,
  scheduled: hours,
  rate: money,
  gain: quantity.max(1000),
  cut: percent,
  investment: money,
});
export type Duty = z.infer<typeof reliabilityInputs>;
export function simulateDuty(input: Duty) {
  if (!reliabilityInputs.safeParse(input).success) return null;
  const { mtbf, mttr, scheduled, rate, gain, cut, investment } = input;
  function cycle(between: number, repair: number) {
    const availability = inherent(between, repair)!;
    return {
      mtbf: between,
      mttr: repair,
      availability,
      downtime: (scheduled * repair) / (between + repair),
    };
  }
  const base = cycle(mtbf, mttr),
    next = cycle(mtbf * (1 + gain / 100), mttr * (1 - cut / 100));
  const saved = base.downtime - next.downtime;
  return { base, next, saved, net: saved * rate - investment };
}
const energyInputs = z.object({
  power: quantity.max(1e7),
  hours,
  price: quantity.max(1000),
  cut: percent,
});
export function simulateEnergy(input: z.infer<typeof energyInputs>) {
  if (!energyInputs.safeParse(input).success) return null;
  const { power, hours, price, cut } = input;
  const base = energy(power, 1, hours)!,
    next = energy(power, 1 - cut / 100, hours)!;
  const saved = savings(base, next)!;
  return { base, next, saved, annual: cost(saved, price)! };
}
