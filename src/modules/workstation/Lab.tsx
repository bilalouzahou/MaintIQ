import { processAssets } from "../../app/navigation";
import { ProcessFilter } from "./ProcessFilter";
import {
  priority,
  recommendation,
  verified,
  score,
} from "../../engineering/safety";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useState } from "react";
import { months } from "../../app/config";
import type { Asset } from "../../models";
import { pareto, reliability, type Basis } from "../../engineering/reliability";
import { useStore } from "../../store";
import { Filter, value, tag } from "./Shared";

type Report = ReturnType<typeof reliability>;
const headings = [
  "Uptime",
  "Failures",
  "Repairs",
  "Active repair",
  "Downtime",
  "Cost",
  "MTBF",
  "MTTR",
  "Observed availability",
  "Est. inherent availability",
];
function indicators(r: Report) {
  return [
    value(r.hours, "h"),
    r.failures.length,
    r.repairs,
    value(r.active, "h"),
    value(r.downtime, "h"),
    value(r.costEUR, "€"),
    value(r.mtbf, "h"),
    value(r.mttr, "h"),
    value(r.availability, "%"),
    value(r.inherent, "%"),
  ];
}
function Analysis({
  assets,
  period,
  report,
}: {
  assets: Asset[];
  period: string[];
  report: Report;
}) {
  const d = useStore((s) => s.data);
  const figures = indicators(report);
  const [basis, set] = useState<Basis>("count");
  const groups = pareto(d, report.failures, basis);
  const modes = d.fmea
    .filter((f) => assets.some((a) => a.id === f.assetId))
    .sort((a, b) => b.severity - a.severity || priority(b) - priority(a));
  const [trend, choose] = useState("count");
  const history = period.map((month) => {
    const r = reliability(d, assets, [month]);
    return {
      month,
      count: r.failures.length,
      downtime: r.downtime,
      cost: r.costEUR,
      report: r,
    };
  });
  const measures = [
    { id: "count", name: "Failures" },
    { id: "downtime", name: "Downtime (h)" },
    { id: "cost", name: "Cost (€)" },
  ];
  return (
    <>
      <div className="strip">
        {[6, 7, 8, 1, 4, 5].map((i) => (
          <div
            key={i}
            title={
              [
                "",
                "Failures in the selected period",
                "",
                "",
                "Total recorded work order downtime",
                "Recorded work order cost",
                "Mean time between failures = operating hours ÷ failures",
                "Mean time to repair = active repair hours ÷ completed corrective repairs",
                "Operating time ÷ (operating time + downtime) × 100",
              ][i]
            }
          >
            {headings[i]}
            <b>{figures[i]}</b>
          </div>
        ))}
      </div>
      <div className="charts">
        <article>
          <h2>Monthly history</h2>
          <Filter
            label="Monthly trend"
            all={false}
            items={measures}
            selected={trend}
            set={choose}
          />
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={history}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                contentStyle={{ background: "var(--panel)" }}
                cursor={{ fill: "var(--water)" }}
              />
              <Bar
                dataKey={trend}
                name={measures.find((m) => m.id === trend)?.name}
                fill="var(--accent)"
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </article>
        <article>
          <h2>Failure causes · Pareto</h2>
          <Filter
            label="Pareto basis"
            all={false}
            items={[
              { id: "count", name: "Failure count" },
              { id: "downtimeH", name: "Downtime" },
              { id: "costEUR", name: "Cost" },
            ]}
            selected={basis}
            set={(v) => set(v as Basis)}
          />
          <p>
            Includes recorded amounts from linked orders for matching failures,
            regardless of order month. Unlinked failures contribute only to
            count.
          </p>
          {groups.map((g) => (
            <div key={g.cause} className="flex items-center gap-3">
              <span>{g.cause}</span>
              <progress
                className="min-w-0 flex-1"
                max={groups[0][basis] || 1}
                value={g[basis]}
              />
              {value(
                g[basis],
                basis === "count" ? "" : basis === "costEUR" ? "€" : "h",
              )}{" "}
              · {value(g.cumulative, "%")} cumulative
            </div>
          ))}
          {!groups.length && <p>No failures in this period.</p>}
        </article>
      </div>
      <article>
        <details>
          <summary>FMEA / AMDEC · {modes.length} current failure modes</summary>
          <p>
            RPN = severity × occurrence × detection. Review severity 9–10 first,
            regardless of RPN. Scores alone cannot establish safety.
          </p>
          {modes.map((f) => {
            const action = recommendation(d, f);
            return (
              <section key={f.id}>
                <h3>
                  {tag(f.assetId)} · {f.mode}
                </h3>
                <p>
                  {f.cause} → {f.system}
                </p>
                <p>
                  RPN {f.severity} × {f.occurrence} × {f.detection} ={" "}
                  {priority(f)} → {priority(f.revised)} (
                  {verified(action) ? "verified" : "proposed"})
                </p>
                <p>
                  {action.action} · {action.status}
                </p>
              </section>
            );
          })}
          {d.hazards
            .filter((h) => assets.some((a) => a.id === h.assetId))
            .map((h) => (
              <section key={h.id}>
                <h3>
                  {tag(h.assetId)} · {h.description}
                </h3>
                {d.risks
                  .filter((r) => r.hazardId === h.id)
                  .map((r) => (
                    <p
                      key={r.id}
                      title="Likelihood × severity. Ordinal scores do not measure accident probability."
                    >
                      Risk · {r.likelihood} × {r.severity} = {score(r)} →{" "}
                      {r.residual.likelihood} × {r.residual.severity} ={" "}
                      {score(r.residual)} ·{" "}
                      {h.status === "Verified" ? "verified" : "proposed"}
                    </p>
                  ))}
              </section>
            ))}
        </details>
      </article>
    </>
  );
}
export function Lab() {
  const d = useStore((s) => s.data);
  const choices = processAssets(d.assets);
  const [id, select] = useState("");
  const [span, range] = useState("12");
  const assets = choices.filter((a) => !id || id === a.id);
  const period = months.slice(-Number(span));
  return (
    <div className="desk">
      <div className="toolbar">
        <h1>Reliability</h1>
        <ProcessFilter {...{ assets: choices, id, select, span, range }} />
      </div>
      <Analysis
        assets={assets}
        period={period}
        report={reliability(d, assets, period)}
      />
    </div>
  );
}
