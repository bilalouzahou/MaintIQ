import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import {
  Asset,
  EquipmentMeasurement,
  EnergyRecord,
  metrics,
  type Metric,
} from "../../models";
import { readings, severity } from "../../engineering/reliability";
import { commit, useStore } from "../../store";
import { months } from "../../app/config";
import { Editor, Field, Grid, replace, value, uid, Filter } from "./Shared";
export function ReadingEditor({
  a,
  row,
}: {
  a: Asset;
  row?: EquipmentMeasurement;
}) {
  const d = useStore((s) => s.data);
  return (
    <Editor
      label={row ? "Edit reading" : "New reading"}
      title="Simulated measurement"
      save={(get) => {
        const m = EquipmentMeasurement.parse({
          id: row?.id ?? uid("M"),
          assetId: a.id,
          timestamp: get("date") + "T10:00:00Z",
          origin: "Simulated",
          temperatureC: +get("temperatureC"),
          vibrationMmS: +get("vibrationMmS"),
          powerKW: +get("powerKW"),
          pressureBar: get("pressureBar") ? +get("pressureBar") : undefined,
        });
        commit({ ...d, measurements: replace(d.measurements, m) });
      }}
    >
      <Field
        name="date"
        type="date"
        label="Observation date"
        min="2025-01-01"
        max="2025-12-31"
        initial={row?.timestamp.slice(0, 10)}
      />
      {(
        ["vibrationMmS", "temperatureC", "powerKW", "pressureBar"] as const
      ).map((k) => (
        <Field
          key={k}
          name={k}
          label={metrics[k]}
          type="number"
          min={k === "temperatureC" ? -273.15 : 0}
          optional={k === "pressureBar"}
          initial={row?.[k]}
        />
      ))}
    </Editor>
  );
}
export function Exposure({ a }: { a: Asset }) {
  const d = useStore((s) => s.data);
  const [month, set] = useState("2025-12");
  const row = d.energy.find((e) => e.assetId === a.id && e.month === month);
  return (
    <Editor
      label={row ? "Edit monthly log" : "Create monthly log"}
      title="Monthly operation and estimated energy"
      save={(get) => {
        const entry = EnergyRecord.parse({
          id: row?.id ?? uid("E"),
          assetId: a.id,
          month,
          hours: +get("hours"),
          factor: +get("factor"),
          inputKW: get("inputKW") ? +get("inputKW") : undefined,
          tariff: get("tariff") ? +get("tariff") : undefined,
          source: get("source"),
          assumptions: get("assumptions"),
          origin: "Estimated",
        });
        commit({ ...d, energy: replace(d.energy, entry) });
      }}
    >
      <Field
        name="month"
        label="Month"
        items={months}
        initial={month}
        change={set}
      />
      <Field
        key={month}
        name="hours"
        type="number"
        label="Operating hours (h)"
        initial={row?.hours}
      />
      <Field
        key={"power" + month}
        name="inputKW"
        type="number"
        optional
        label={"Electrical kW · blank uses " + a.ratedKW}
        initial={row?.inputKW}
      />
      <Field
        key={"rate" + month}
        name="tariff"
        type="number"
        optional
        label="EUR/kWh · blank uses Settings"
        initial={row?.tariff}
      />
      <Field
        key={"source" + month}
        name="source"
        label="Source"
        initial={row?.source ?? "Synthetic operating log"}
      />
      <Field
        key={"basis" + month}
        name="assumptions"
        label="Assumptions"
        initial={row?.assumptions ?? "Constant average electrical load"}
      />
      <Field
        key={"load" + month}
        name="factor"
        type="number"
        label="Load fraction (0–1)"
        max={1}
        initial={row?.factor}
      />
    </Editor>
  );
}
const keys = Object.keys(metrics) as Metric[];
export function Monitoring({ a }: { a: Asset }) {
  const d = useStore((s) => s.data);
  const [key, set] = useState<Metric>("vibrationMmS");
  const [date, select] = useState("");
  const points = readings(d, a, key);
  const selected = points.find((p) => p.date === date) ?? points.at(-1);
  const sample = d.measurements.find(
    (m) =>
      m.assetId === a.id && m.timestamp.startsWith(selected?.date ?? "missing"),
  );
  const [warning, critical] = a.limits[key];
  return (
    <>
      <h2>Simulated observations · latest by channel</h2>
      <Grid
        headers={["Channel", "Latest", "Date", "Condition"]}
        rows={keys.map((k) => {
          const last = readings(d, a, k).at(-1);
          const status = last ? severity(a, k, last.value) : "—";
          return [
            metrics[k],
            last ? value(last.value) : "—",
            last?.date,
            <span data-state={status}>{status}</span>,
          ];
        })}
      />
      <div className="toolbar">
        <ReadingEditor a={a} />
        <Exposure a={a} />
      </div>
      <div className="toolbar">
        <Filter
          label="Measurement"
          all={false}
          items={keys.map((id) => ({ id, name: metrics[id] }))}
          selected={key}
          set={(k) => {
            set(k as Metric);
            select("");
          }}
        />
        {selected && (
          <>
            <Filter
              all={false}
              label="Historical date"
              items={points.map((p) => p.date)}
              selected={selected.date}
              set={select}
            />
            {value(selected.value, metrics[key].split("(")[1].slice(0, -1))}{" "}
            {severity(a, key, selected.value)}
            {key !== "hours" && sample && (
              <ReadingEditor key={sample.id} a={a} row={sample} />
            )}
          </>
        )}
      </div>
      {selected ? (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={points} margin={{ top: 15, right: 42, left: 0 }}>
            <XAxis dataKey="date" minTickGap={18} />
            <YAxis domain={["auto", "auto"]} />
            <Tooltip contentStyle={{ background: "var(--panel)" }} />
            <ReferenceLine x={selected.date} stroke="var(--muted)" />
            <ReferenceLine
              y={warning}
              ifOverflow="extendDomain"
              stroke="var(--amber)"
            />
            <ReferenceLine
              y={critical}
              ifOverflow="extendDomain"
              stroke="var(--red)"
            />
            <Line
              dataKey="value"
              name={metrics[key]}
              stroke="var(--accent)"
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <p>No samples for this channel.</p>
      )}
      <div className="toolbar">
        <span data-state="Watch">Warning ≥ {warning}</span>
        <span data-state="Critical">Critical ≥ {critical}</span>
        <Editor
          label="Edit thresholds"
          title={metrics[key]}
          save={(get) =>
            commit({
              ...d,
              assets: replace(
                d.assets,
                Asset.parse({
                  ...a,
                  limits: {
                    ...a.limits,
                    [key]: [+get("warning"), +get("critical")],
                  },
                }),
              ),
            })
          }
        >
          <Field
            name="warning"
            label="Warning"
            type="number"
            initial={warning}
          />
          <Field
            name="critical"
            label="Critical"
            type="number"
            initial={critical}
          />
        </Editor>
      </div>
    </>
  );
}
