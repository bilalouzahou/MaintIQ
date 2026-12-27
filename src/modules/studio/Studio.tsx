import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CartesianGrid,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { processAssets } from "../../app/navigation";
import { useStore } from "../../store";
import { Focus, Compare } from "../../components/visual/Instruments";
import {
  Parameter,
  Pair,
  Legend,
} from "../../components/visual/SimulationTools";
import { simulateDuty } from "../../engineering/simulation";
import { readings } from "../../engineering/reliability";
import { investigate } from "../../engineering/studio";
import { Filter, value } from "../workstation/Shared";
import { Reports } from "./Reports";
import type { Asset } from "../../models";

const strategies = ["Corrective", "Preventive", "Condition-based"];
function Pump({ pump }: { pump: Asset }) {
  const { data, settings } = useStore();
  const x = investigate(data, settings, pump, 12);
  const [first, second] = x.halves;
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
            <ResponsiveContainer width="100%" height={150}>
              <LineChart data={vibration} margin={{ right: 14, top: 8 }}>
                <CartesianGrid
                  vertical={false}
                  stroke="var(--line)"
                  strokeDasharray="4 4"
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v) =>
                    new Date(v).toLocaleString("en", {
                      month: "short",
                      timeZone: "UTC",
                    })
                  }
                  minTickGap={18}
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
          <p>Recurring vibration · check alignment and seals.</p>
          <p data-state="High">
            Review isolation and guarding independently of reliability.
          </p>
          {x.safety.map((f) => (
            <p data-state="Critical" key={f.id}>
              {f.title} · {f.suggestion}
            </p>
          ))}
        </article>
        <article>
          <h2>Operating assumptions</h2>
          <small>Jan–Jun 2025 baseline · hypothetical costs and gains.</small>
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
          <h3
            title={
              [
                "Repair after failure",
                "Scheduled alignment and seal checks",
                "Plan repairs using vibration alerts",
              ][index]
            }
          >
            {strategies[index]} maintenance
          </h3>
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
          <small>Select a strategy to edit.</small>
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
        <h2>Simulated pump history · 2025</h2>
        {x.comparable ? (
          <div className="pump-history">
            {(
              [
                ["mtbf", "MTBF", "h"],
                ["mttr", "MTTR", "h"],
                ["vibration", "Mean vibration", "mm/s"],
                ["availability", "Observed availability", "%"],
              ] as const
            ).map(([key, label, unit]) => {
              const before = first[key],
                after = second[key];
              return (
                <section key={key}>
                  <h3>{label}</h3>
                  {before === null || after === null ? (
                    <p>Comparison unavailable</p>
                  ) : (
                    <Compare
                      label="Before · Jan–Jun → After · Jul–Dec"
                      before={before}
                      after={after}
                      unit={unit}
                      maximum={key === "availability" ? 100 : 0}
                    />
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          <p>Comparable half-year records unavailable.</p>
        )}
      </article>
      <article>
        <details>
          <summary>Model assumptions, formulas and limitations</summary>
          <p>
            Scheduled hours include operation and active repair. Planned stops
            and logistics delays are excluded.
          </p>
          <p>
            Inherent availability = MTBF ÷ (MTBF + MTTR). Annual repair downtime
            = scheduled hours × (1 − availability as a fraction).
          </p>
          <p>
            First-year net benefit = avoided repair hours × hourly loss −
            intervention cost.
          </p>
          <p>
            Historical observed availability uses operating hours ÷ (operating
            hours + recorded downtime). Equal exposure does not establish
            causation. Hypothetical gains assume equivalent duty.
          </p>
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
  const pump = useStore((s) => s.data.assets.find((a) => a.id === "PMP-001"));
  const [open, toggle] = useState(false);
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
