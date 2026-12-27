import { Compare } from "../../components/visual/Instruments";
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
    .sort(
      (a, b) =>
        Math.max(b.severity, b.revised.severity) -
          Math.max(a.severity, a.revised.severity) || priority(b) - priority(a),
    );
  const maximum = Math.max(
    0,
    ...modes.flatMap((f) => [priority(f), priority(f.revised)]),
  );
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
              <YAxis allowDecimals={trend !== "count"} width={46} />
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
          <p title="Linked orders count regardless of order month. Unlinked failures contribute only to event counts.">
            Ranked by selected measure · cumulative share
          </p>
          {groups.map((g) => (
            <div key={g.cause} className="pareto-row">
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
              {value(g.cumulative, "%")}
            </div>
          ))}
          {!groups.length && <p>No failures in this period.</p>}
        </article>
      </div>
      <article>
        <h2>
          FMEA / AMDEC <small>{modes.length} failure modes</small>
        </h2>
        <p data-state="High">
          Review severity 9–10 first. RPN alone cannot establish safety.
        </p>
        <div className="mode-cards">
          {modes.map((f) => {
            const action = recommendation(d, f);
            const high = Math.max(f.severity, f.revised.severity) >= 9;
            return (
              <section key={f.id}>
                <div className="flex justify-between gap-2">
                  {tag(f.assetId)}
                  <small data-state={verified(action) ? "Normal" : "Watch"}>
                    {verified(action) ? "Verified" : "Proposed"}
                  </small>
                </div>
                <h3>{f.mode}</h3>
                {high && (
                  <strong data-state="Critical">
                    High severity · review first
                  </strong>
                )}
                <Compare
                  maximum={maximum}
                  label="Initial RPN → reassessed RPN"
                  before={priority(f)}
                  after={priority(f.revised)}
                />
                <details>
                  <summary>Cause, scores and action</summary>
                  <p>
                    {f.cause} → {f.local} → {f.system}
                  </p>
                  <p>Severity × occurrence × detection</p>
                  <p>
                    {f.severity} × {f.occurrence} × {f.detection} →{" "}
                    {f.revised.severity} × {f.revised.occurrence} ×{" "}
                    {f.revised.detection}
                  </p>
                  <p>
                    {action.action} · {action.status}
                  </p>
                </details>
              </section>
            );
          })}
        </div>
      </article>
      <article>
        <details>
          <summary>Occupational hazards · likelihood × severity</summary>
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
