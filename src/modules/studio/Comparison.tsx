import { Compare } from "../../components/visual/Instruments";
import { annual, change, history } from "../../engineering/decision";
import { priority, score } from "../../engineering/safety";
import type { Props } from "./Evidence";
import { Grid, value } from "../workstation/Shared";
import { Link } from "react-router-dom";
export function Differences({ rows }: { rows: ReturnType<typeof change>[] }) {
  return (
    <Grid
      headers={["Indicator", "Baseline", "Comparison", "Change", "Relative"]}
      rows={rows.map((r) => [
        <>
          {r.label}
          {r.base !== null && r.next !== null && r.base >= 0 && r.next >= 0 && (
            <Compare
              before={r.base}
              after={r.next}
              label="Baseline → comparison"
            />
          )}
        </>,
        value(r.base, r.unit),
        value(r.next, r.unit),
        value(r.delta, r.unit === "%" ? "pp" : r.unit),
        value(r.percent, "%"),
      ])}
    />
  );
}
export function Comparison({ x }: Props) {
  return (
    <>
      <article>
        <h2>Historical comparison · January–June → July–December 2025</h2>
        <p>
          Simulated failure and work order history, operating logs and vibration
          samples. Equal exposure is required. Similar service and sampling are
          assumed. Availability shifts use percentage points. These periods do
          not verify intervention effects.
        </p>
        {x.comparable ? (
          <Differences rows={history(x)} />
        ) : (
          <p>
            Comparison unavailable · check installation, complete logs and equal
            positive hours.
          </p>
        )}
        <h2>Initial → reassessed ratings</h2>
        <p>
          Proposed until reviewed. Ordinal changes cannot quantify accident
          probability. Review the scope of each action independently.
        </p>
        <Differences
          rows={[
            ...x.modes.map(({ f, action }) =>
              change(
                f.id + " · " + action.status,
                "RPN",
                priority(f),
                priority(f.revised),
                false,
              ),
            ),
            ...x.risks.map(({ h, r, residual }) =>
              change(
                h.id + " · " + h.status,
                "points",
                score(r),
                residual,
                false,
              ),
            ),
          ]}
        />
      </article>
      <article>
        <h2>Annual alternatives · estimated</h2>
        <Link to={"/studio?mode=energy&asset=" + encodeURIComponent(x.a.id)}>
          Model an efficiency scenario ↗
        </Link>
        <p>
          Each alternative assumes equivalent useful output. Confirm delivery,
          pressure and quality before interpreting savings. Verification status
          is user reported. Do not sum alternatives.
        </p>
        {!x.plans.length && <p>No efficiency scenarios.</p>}
        {x.plans.map(({ p, result: r }) => (
          <section key={p.id} className="py-3">
            <h3>
              {p.id} · {p.description} · {p.status}
            </h3>
            <p>
              {p.plan ? "Saved duties" : "Monthly logs"} · {p.assumptions}
            </p>
            <p>
              {value(p.power, "kW")} × {value(p.load * 100, "%")} ×{" "}
              {value(p.hours, "h")} → {value(p.nextPower, "kW")} ×{" "}
              {value(p.improvedLoad * 100, "%")} × {value(p.nextHours, "h")} ·{" "}
              {value(p.tariff, "EUR/kWh")} · {value(p.factor, "kg CO₂e/kWh")}
            </p>
            {r ? (
              <>
                <Differences rows={annual(r)} />
                <p>
                  Annual savings · {value(r.delta, "kWh")} ·{" "}
                  {value(r.electric, "EUR")} · Avoided{" "}
                  {value(r.avoided, "kg CO₂e")}. Negative savings indicate
                  increases.
                </p>
                <p>
                  Investment {value(p.investmentEUR, "EUR")} · Other savings{" "}
                  {value(p.other, "EUR/year")} less additional costs{" "}
                  {value(p.extra, "EUR/year")} · Net {value(r.net, "EUR/year")}{" "}
                  · Simple payback {value(r.years, "years")}
                </p>
              </>
            ) : (
              <p>Unavailable · annual logs or positive duties missing.</p>
            )}
          </section>
        ))}
      </article>
    </>
  );
}
