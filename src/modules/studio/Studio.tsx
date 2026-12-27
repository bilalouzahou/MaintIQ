import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { processAssets } from "../../app/navigation";
import { useStore } from "../../store";
import { Focus } from "../../components/visual/Instruments";
import {
  Parameter,
  Pair,
  Legend,
} from "../../components/visual/SimulationTools";
import { simulateDuty } from "../../engineering/simulation";
import { pumpStudy, readings } from "../../engineering/reliability";
import { investigate } from "../../engineering/studio";
import { Filter, value } from "../workstation/Shared";
import { Reports } from "./Reports";
import type { Asset } from "../../models";

const strategies = ["Corrective", "Preventive", "Condition-based"];
function Pump({ pump }: { pump: Asset }) {
  const { data, settings } = useStore();
  const [first, second] = pumpStudy(data);
  const x = investigate(data, settings, pump, 12);
  const [baseline, change] = useState({
    mtbf: first.mtbf ?? NaN,
    mttr: first.mttr ?? NaN,
    scheduled: 8760,
    rate: 500,
  });
  const [plans, edit] = useState([
    { gain: 0, cut: 0, investment: 0 },
    { gain: 20, cut: 10, investment: 1500 },
    { gain: 30, cut: 15, investment: 3000 },
  ]);
  const [index, pick] = useState(1);
  const plan = plans[index];
  const results = plans.map((p) => simulateDuty({ ...baseline, ...p }));
  const result = results[index];
  function adjust(field: keyof typeof plan, n: number) {
    edit(plans.map((p, i) => (i === index ? { ...p, [field]: n } : p)));
  }
  const vibration = readings(data, pump, "vibrationMmS");
  return (
    <>
      <div className="experiment">
        <article>
          <h2>Cooling pump · simulated history</h2>
          <Focus asset={pump} />
          <h3>
            Vibration · 2025 <span className="unit">mm/s</span>
          </h3>
          {vibration.length ? (
            <ResponsiveContainer width="100%" height={122}>
              <LineChart data={vibration} margin={{ right: 14, top: 8 }}>
                <XAxis
                  dataKey="date"
                  tickFormatter={(v) => String(v).slice(5, 7)}
                  height={24}
                />
                <YAxis width={26} />
                <Tooltip contentStyle={{ background: "var(--panel)" }} />
                <Line
                  dataKey="value"
                  name="mm/s"
                  stroke="var(--air)"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p>No vibration samples.</p>
          )}
          <p>
            <strong>Problem</strong> · Recurrent failures and high vibration.
          </p>
          <p>
            <strong>Intervention</strong> · Check alignment and seal condition.
          </p>
          <p>
            <strong>Recommendation</strong> · Compare vibration and failures at
            equivalent duty before adopting a strategy.
          </p>
          <p data-state="High">
            Reliability gains do not establish safety. Review isolation and
            guarding separately.
          </p>
          {x.safety.map((f) => (
            <p data-state="Critical" key={f.id}>
              {f.title} · {f.suggestion}
            </p>
          ))}
        </article>
        <article>
          <h2>Operating assumptions</h2>
          <small>
            Starting values from Jan–Jun 2025 where available. Costs and
            improvements are hypothetical.
          </small>
          <Parameter
            label="Baseline MTBF"
            unit="h"
            n={baseline.mtbf}
            min={0.01}
            max={1e7}
            set={(mtbf) => change({ ...baseline, mtbf })}
          />
          <Parameter
            label="Baseline MTTR"
            unit="h"
            n={baseline.mttr}
            max={8760}
            set={(mttr) => change({ ...baseline, mttr })}
          />
          <Parameter
            label="Scheduled hours"
            unit="h/year"
            hint="Operating plus repair time in a non-leap year"
            n={baseline.scheduled}
            max={8760}
            set={(scheduled) => change({ ...baseline, scheduled })}
          />
          <Parameter
            label="Downtime cost"
            unit="€/h"
            n={baseline.rate}
            max={1e9}
            set={(rate) => change({ ...baseline, rate })}
          />
          <h3>{strategies[index]} maintenance</h3>
          <small>
            {
              [
                "Repair after failure. The unchanged duty serves as the reference.",
                "Scheduled alignment checks and seal work may prevent failures and shorten repairs.",
                "Vibration alerts may allow earlier intervention and advance preparation of spares.",
              ][index]
            }
          </small>
          <Parameter
            label="MTBF gain"
            unit="%"
            slider
            n={plan.gain}
            max={1000}
            set={(n) => adjust("gain", n)}
          />
          <Parameter
            label="MTTR reduction"
            unit="%"
            slider
            n={plan.cut}
            max={100}
            set={(n) => adjust("cut", n)}
          />
          <Parameter
            label="Intervention cost"
            unit="€"
            n={plan.investment}
            max={1e9}
            set={(n) => adjust("investment", n)}
          />
        </article>
        <article>
          <h2>Estimated impact · year one</h2>
          {result ? (
            <>
              <Legend />
              {(["mtbf", "mttr", "availability", "downtime"] as const).map(
                (key, i) => (
                  <Pair
                    key={key}
                    label={
                      [
                        "MTBF",
                        "MTTR",
                        "Inherent availability",
                        "Repair downtime",
                      ][i]
                    }
                    unit={["h", "h", "%", "h/year"][i]}
                    base={result.base[key]}
                    next={result.next[key]}
                  />
                ),
              )}
              <div className="impact" aria-live="polite">
                <div>
                  Downtime saved<b>{value(result.saved, "h")}</b>
                </div>
                <div>
                  Net benefit<b>{value(result.net, "€")}</b>
                </div>
              </div>
            </>
          ) : (
            <p role="alert">Check input ranges.</p>
          )}
          <h3>Compare strategies</h3>
          <small>First-year net benefit · select a strategy to edit.</small>
          {strategies.map((name, i) => (
            <button
              key={name}
              className="strategy"
              aria-pressed={i === index}
              onClick={() => pick(i)}
            >
              <span>
                {name}
                <small>
                  {results[i] ? (
                    <>
                      +{plans[i].gain}% MTBF · −{plans[i].cut}% MTTR ·{" "}
                      {value(plans[i].investment, "€")}
                    </>
                  ) : (
                    "Check inputs"
                  )}
                </small>
              </span>
              {value(results[i]?.net ?? null, "€")}
            </button>
          ))}
        </article>
      </div>
      <article>
        <details>
          <summary>Model assumptions and historical comparison</summary>
          <p>
            Scheduled time includes operation and active corrective repair.
            Inherent availability = MTBF ÷ (MTBF + MTTR). Repair downtime =
            scheduled hours × unavailable fraction. Excludes planned stops and
            logistics delays.
          </p>
          <p>
            First-year net benefit = avoided repair hours × hourly loss −
            incremental intervention cost. Equal production duty assumed. The
            example compares no change with modest and larger assumed gains at
            increasing cost. These are sensitivity tests without measured
            effectiveness data.
          </p>
          {x.comparable ? (
            <>
              {[first, second].map((r) => (
                <p key={r.period}>
                  {r.period} · MTBF {value(r.mtbf, "h")} · MTTR{" "}
                  {value(r.mttr, "h")} · Mean vibration{" "}
                  {value(r.vibration, "mm/s")} · Observed availability{" "}
                  {value(r.availability, "%")}
                </p>
              ))}
              <p>Equal exposure does not establish causation.</p>
            </>
          ) : (
            <p>Comparable half-year records unavailable.</p>
          )}
        </details>
      </article>
    </>
  );
}
function ExportPanel() {
  const data = useStore((s) => s.data);
  const rows = processAssets(data.assets);
  const [params] = useSearchParams();
  const [id, select] = useState(params.get("asset") ?? "PMP-001");
  const asset = rows.find((a) => a.id === id) ?? rows[0];
  const files = data.investigations.filter((f) => f.assetId === asset?.id);
  const [fileId, choose] = useState("");
  const file = files.find((f) => f.id === fileId) ?? files[0];
  if (!asset) return <p>No equipment available.</p>;
  return (
    <>
      <Filter
        label="Equipment"
        items={rows.map((a) => ({ id: a.id, name: a.id + " · " + a.name }))}
        selected={asset.id}
        all={false}
        set={select}
      />
      {files.length > 1 && (
        <Filter
          label="Investigation"
          items={files.map((f) => ({ id: f.id, name: f.title }))}
          selected={file.id}
          all={false}
          set={choose}
        />
      )}
      <Reports key={asset.id + file?.id} asset={asset.id} file={file} />
    </>
  );
}
export function Studio() {
  const [params] = useSearchParams();
  const pump = useStore((s) => s.data.assets.find((a) => a.id === "PMP-001"));
  const [open, toggle] = useState(
    params.get("mode") === "reports" || params.get("tab") === "5",
  );
  return (
    <div className="desk studio">
      <div className="toolbar">
        <h1>Simulator</h1>
        <small>Hypothetical scenarios · unsaved</small>
      </div>
      {pump?.category === "Pump" ? (
        <Pump pump={pump} />
      ) : (
        <p>Cooling pump PMP-001 unavailable. Check the saved dataset.</p>
      )}
      <article>
        <details open={open} onToggle={(e) => toggle(e.currentTarget.open)}>
          <summary>Reports and exports · stored records only</summary>
          {open && <ExportPanel />}
        </details>
      </article>
    </div>
  );
}
