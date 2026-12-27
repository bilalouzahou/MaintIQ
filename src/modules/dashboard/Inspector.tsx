import { Focus } from "../../components/visual/Instruments";
import { specs } from "../../models";
import { reliability } from "../../engineering/reliability";
import { value } from "../workstation/Shared";
import { useState } from "react";
import { Activity, TriangleAlert, Wrench, Crosshair } from "lucide-react";
import {
  LineChart,
  Line,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import type { Asset } from "../../models";
import { useStore } from "../../store";
import { months, asOf } from "../../app/config";
import type { summarize } from "./summary";
export type Result = ReturnType<typeof summarize>;
export function Inspector({
  asset,
  result,
  period,
}: {
  asset: Asset;
  result: Result;
  period: number;
}) {
  const d = useStore((s) => s.data);
  const [temperature, set] = useState(false);
  const points = d.measurements
    .filter(
      (m) =>
        m.assetId === asset.id &&
        months.slice(-period).includes(m.timestamp.slice(0, 7)),
    )
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const hours = reliability(d, [asset], months.slice(-period)).hours;
  const alerts = result.alerts.filter((a) => a.assetId === asset.id);
  const latest = points.at(-1);
  const tasks = [...result.overdue, ...result.upcoming].filter(
    (t) => t.assetId === asset.id,
  );
  const risks = result.risks.filter((r) => r.assetId === asset.id);
  return (
    <article className="inspector">
      <h2>
        <Crosshair />
        Equipment inspector <small>{asset.id}</small>
      </h2>
      <section>
        <Focus asset={asset} />
        <p>{d.facilities.find((f) => f.id === asset.facilityId)?.name}</p>

        <details>
          <summary>Specifications</summary>
          {asset.manufacturer} · {asset.model}
          {specs[asset.category].map((k, i) => (
            <p key={k}>
              {k} · {asset.values[i]}
            </p>
          ))}
        </details>
        <dl>
          <dt>Operating time</dt>
          <dd>{value(hours, "h")}</dd>
          <dt>Rated power</dt>
          <dd>
            <span className="rated">
              {asset.ratedKW} <span className="unit">kW</span>
            </span>
          </dd>
        </dl>
      </section>
      <section>
        <h3>
          <Activity />
          Simulated measurements <time>{latest?.timestamp.slice(0, 10)}</time>
        </h3>
        {latest ? (
          <>
            <div className="sensors">
              {[false, true].map((t) => (
                <button
                  key={String(t)}
                  aria-pressed={t === temperature}
                  onClick={() => set(t)}
                >
                  {t ? "Temperature" : "Vibration"}
                  <b>
                    {t
                      ? latest.temperatureC
                      : latest.vibrationMmS.toLocaleString("en", {
                          maximumFractionDigits: 1,
                          minimumFractionDigits: 1,
                        })}{" "}
                    <span className="unit">{t ? "°C" : "mm/s"}</span>
                  </b>
                </button>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={95}>
              <LineChart data={points} margin={{ right: 12, top: 7 }}>
                <CartesianGrid
                  stroke="var(--line)"
                  vertical={false}
                  strokeDasharray="3 4"
                />
                <XAxis
                  dataKey="timestamp"
                  tickFormatter={(v) =>
                    new Date(v).toLocaleString("en", {
                      month: "short",
                      timeZone: "UTC",
                    })
                  }
                  axisLine={false}
                  tickLine={false}
                  height={22}
                />
                <YAxis
                  width={30}
                  domain={["auto", "auto"]}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  labelFormatter={(v) => String(v).slice(0, 10)}
                  contentStyle={{
                    background: "var(--panel)",
                    borderColor: "var(--line)",
                  }}
                />
                <Line
                  dataKey={temperature ? "temperatureC" : "vibrationMmS"}
                  name={temperature ? "°C" : "mm/s"}
                  stroke="var(--accent)"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </>
        ) : (
          <p>No measurements in this period.</p>
        )}
      </section>
      <section>
        <h3>
          <TriangleAlert />
          Active alerts · {alerts.length}
        </h3>
        {alerts.map((a, i) => (
          <p key={i} data-state={a.level}>
            {a.level} · {a.message}
          </p>
        ))}
      </section>
      <section>
        <h3>
          <Wrench />
          Maintenance
        </h3>
        {tasks.map((t) => (
          <div key={t.id}>
            {t.task}
            <p data-state={t.due < asOf ? "High" : ""}>
              {t.due < asOf ? "Overdue" : "Due"} · {t.due}
            </p>
          </div>
        ))}
        {!tasks.length && "No open tasks"}
      </section>
      <section>
        <h3>
          <TriangleAlert />
          Associated hazards
        </h3>
        {risks.map((r) => (
          <div key={r.id} className="flex justify-between gap-2">
            {d.hazards.find((h) => h.id === r.hazardId)?.description}
            <span data-state={r.level}>{r.level}</span>
          </div>
        ))}
        {!risks.length && "No assessed hazards"}
      </section>
    </article>
  );
}
