import { Timeline, Focus, Detail } from "../../components/visual/Instruments";
import { AreaChart, Area } from "recharts";
import { RecordLink } from "../studio/Bridge";
import { Bridge, useScope } from "../studio/Bridge";
import { Linked } from "./Actions";
import { Fmea } from "./Fmea";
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
import type { Asset, FailureRecord } from "../../models";
import {
  pareto,
  reliability,
  pumpStudy,
  type Basis,
} from "../../engineering/reliability";
import { useStore } from "../../store";
import { Grid, Tabs, Filter, value, tag } from "./Shared";
import { Tasks, Orders, FailureEditor } from "./Maintenance";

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
  "Observed",
  "Est. inherent",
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
  const study = pumpStudy(d);
  const intervention = d.orders.find((o) => o.id === "WO-21");
  const figures = indicators(report);
  const [tracked, track] = useState("");
  const unit =
    assets.find((a) => a.id === tracked) ??
    assets.find((a) => a.condition === "Critical") ??
    assets[0];
  const samples = d.measurements
    .filter(
      (m) =>
        m.assetId === unit?.id &&
        period.includes(m.timestamp.slice(0, 7)) &&
        m.vibrationMmS != null,
    )
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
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
        {[6, 7, 8, 9, 4, 5].map((i) => (
          <div key={i}>
            {headings[i]}
            <b>{figures[i]}</b>
          </div>
        ))}
      </div>
      {unit && (
        <article className="pair">
          <Focus asset={unit}>
            <select
              aria-label="Condition monitoring equipment"
              value={unit.id}
              onChange={(e) => track(e.target.value)}
            >
              {assets.map((a) => (
                <option key={a.id}>{a.id}</option>
              ))}
            </select>
          </Focus>
          <div>
            <h2>Vibration · mm/s</h2>
            {samples.length ? (
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={samples}>
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={(v) => String(v).slice(5, 10)}
                  />
                  <YAxis width={36} />
                  <Tooltip contentStyle={{ background: "var(--panel)" }} />
                  <Area
                    dataKey="vibrationMmS"
                    name="Vibration (mm/s)"
                    stroke="var(--accent)"
                    fill="var(--accent)"
                    fillOpacity={0.16}
                    strokeWidth={2}
                    animationDuration={450}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p>No vibration samples in this period.</p>
            )}
          </div>
        </article>
      )}
      <article>
        <details>
          <summary>Calculation inputs and assumptions</summary>
          <Grid headers={headings} rows={[figures]} />
          <p>
            MTBF = pooled monthly operating hours / failures. MTTR = active
            repair hours / completed corrective orders. Observed availability =
            100 × uptime / (uptime + all downtime). Estimated inherent
            availability = 100 × MTBF / (MTBF + MTTR).
          </p>
          <p>
            Monthly energy logs supply uptime. Failures use occurrence date.
            Started orders contribute incurred cost and downtime in the start
            month, including planned stops. A dash indicates missing exposure,
            unknown completed repair time or an undefined ratio.
          </p>
        </details>
      </article>
      <article>
        <Detail title="Equipment comparison">
          <Grid
            headers={["Asset", ...headings]}
            rows={assets.map((a) => [
              tag(a.id),
              ...indicators(reliability(d, [a], period)),
            ])}
          />
        </Detail>
      </article>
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
        <Grid
          headers={["Month", ...headings]}
          rows={history.map((r) => [r.month, ...indicators(r.report)])}
        />
      </article>
      <article>
        <h2>{tag("PMP-001")} Cooling pump study · fixed periods</h2>
        <p>
          Baseline and post-intervention windows, independent of filters.{" "}
          {intervention?.completion} · {intervention?.notes}. Synthetic
          comparison only. Vibration is the sample mean.
        </p>
        <Grid
          headers={["Period", "Vibration", ...headings]}
          rows={study.map((r) => [
            r.period,
            value(r.vibration, "mm/s"),
            ...indicators(r),
          ])}
        />
      </article>
    </>
  );
}
function Failures({
  events,
  assets,
}: {
  events: FailureRecord[];
  assets: Asset[];
}) {
  const d = useStore((s) => s.data);
  const [q, search] = useState("");
  const [basis, set] = useState<Basis>("count");
  const filtered = events.filter((f) =>
    [
      f.id,
      f.assetId,
      f.orderId,
      f.cause,
      f.date,
      d.assets.find((a) => a.id === f.assetId)?.name,
    ]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  const groups = pareto(d, filtered, basis);
  return (
    <>
      <div className="toolbar">
        <input
          placeholder="Search failures"
          aria-label="Search failures"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <FailureEditor asset={assets[0]?.id} />
      </div>
      <article>
        <Timeline
          title="Failure sequence"
          items={filtered.map((f) => ({
            date: f.date,
            label: f.assetId,
            detail: f.cause,
          }))}
        />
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
          regardless of order month. Unlinked failures contribute only to count.
        </p>
        <Grid
          headers={[
            "Cause",
            "Count",
            "Downtime",
            "Cost",
            "Relative to largest",
            "Cumulative share",
          ]}
          rows={groups.map((g) => [
            g.cause,
            g.count,
            value(g.downtimeH, "h"),
            value(g.costEUR, "€"),
            <progress max={groups[0][basis] || 1} value={g[basis]} />,
            <>
              <progress max={100} value={g.cumulative ?? 0} />{" "}
              {value(g.cumulative, "%")}
            </>,
          ])}
        />
      </article>
      <article>
        <details>
          <summary>Failure frequency by equipment</summary>
          <Grid
            headers={["Equipment", "Failures in period"]}
            rows={assets.map((a) => [
              tag(a.id),
              filtered.filter((f) => f.assetId === a.id).length,
            ])}
          />
        </details>
      </article>
      <article>
        <h2>Failure history</h2>
        <Grid
          headers={[
            "Date",
            "Asset",
            "Failure",
            "Cause",
            "Order",
            "Edit",
            "Corrective actions",
          ]}
          rows={filtered
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((f) => [
              f.date,
              tag(f.assetId),
              <RecordLink row={f} table="failures" />,
              f.cause,
              f.orderId ?? "Unlinked",
              <FailureEditor key={f.id} row={f} asset={f.assetId} />,
              <Linked
                link={{
                  source: "failures",
                  sourceId: f.id,
                  assetId: f.assetId,
                }}
                description={"Investigate " + f.cause}
              />,
            ])}
        />
      </article>
    </>
  );
}
export function Lab() {
  const scopeFromStudio = useScope(4);
  const d = useStore((s) => s.data);
  const [tab, set] = useState(scopeFromStudio.tab),
    [facility, site] = useState(""),
    [asset, select] = useState(scopeFromStudio.id),
    [span, windowSize] = useState("12");
  const choices = d.assets.filter(
    (a) => !facility || a.facilityId === facility,
  );
  const assets = choices.filter((a) => !asset || a.id === asset);
  const period = months.slice(-Number(span));
  const report = reliability(d, assets, period);
  return (
    <div className="desk">
      <h1>Reliability Lab</h1>
      <Bridge id={asset} />
      <Tabs
        index={tab}
        set={set}
        names={[
          "Reliability analysis",
          "Failure analysis",
          "Maintenance planning",
          "Work orders",
          "FMEA / AMDEC",
        ]}
      />
      <div className="toolbar">
        <Filter
          label="facilities"
          items={d.facilities}
          selected={facility}
          set={(v) => {
            site(v);
            select("");
          }}
        />
        <Filter
          label="equipment"
          items={choices.map((a) => ({
            id: a.id,
            name: a.id + " · " + a.name,
          }))}
          selected={asset}
          set={select}
        />
        {tab < 2 && (
          <Filter
            all={false}
            label="Observation period"
            items={["3", "6", "12"].map((id) => ({
              id,
              name: months.at(-Number(id)) + " – 2025-12",
            }))}
            selected={span}
            set={windowSize}
          />
        )}
      </div>
      {tab === 4 ? (
        <Fmea assets={assets} />
      ) : tab === 0 ? (
        <Analysis assets={assets} period={period} report={report} />
      ) : tab === 1 ? (
        <Failures
          key={asset + facility}
          events={report.failures}
          assets={assets}
        />
      ) : tab === 2 ? (
        <Tasks assets={assets} />
      ) : (
        <Orders key={asset + facility} assets={assets} />
      )}
    </div>
  );
}
