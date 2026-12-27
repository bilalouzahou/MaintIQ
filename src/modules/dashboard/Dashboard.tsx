import { processAssets } from "../../app/navigation";
import { useState } from "react";
import {
  Activity,
  Boxes,
  TriangleAlert,
  BellRing,
  Zap,
  ShieldAlert,
} from "lucide-react";
import { useStore } from "../../store";
import { summarize } from "./summary";
import { Inspector, type Result } from "./Inspector";
import { Schematic } from "./Schematic";
const format = (v: number | null, digits = 2) =>
  v === null
    ? "—"
    : v.toLocaleString("en-US", { maximumFractionDigits: digits });
function quantity(value: string, unit: string) {
  return (
    <>
      {value} <span className="unit">{unit}</span>
    </>
  );
}
function Strip({ r }: { r: Result }) {
  const energy =
    r.total >= 1e6
      ? quantity(format(r.total / 1e6), "GWh")
      : r.total >= 1000
        ? quantity(format(r.total / 1000), "MWh")
        : quantity(format(r.total), "kWh");
  return (
    <div className="strip">
      <div>
        <Activity />
        Availability
        <b>
          {format(r.availability)}
          {r.availability !== null && <span className="unit">%</span>}
        </b>
      </div>
      <div>
        <Boxes />
        Operational
        <b data-state="Normal">
          {r.assets.filter((a) => a.status === "Operational").length}{" "}
          <small>/ {r.assets.length}</small>
        </b>
      </div>
      <div>
        <TriangleAlert />
        Critical assets
        <b data-state="Critical">
          {r.assets.filter((a) => a.condition === "Critical").length}
        </b>
      </div>
      <div>
        <BellRing />
        Active alerts<b data-state="Watch">{r.alerts.length}</b>
      </div>
      <div title={format(r.total, 6) + " kWh"}>
        <Zap />
        Est. energy<b>{energy}</b>
      </div>
      <div>
        <ShieldAlert />
        High + critical risks<b data-state="High">{r.severe.length}</b>
      </div>
    </div>
  );
}
export function Dashboard() {
  const { data, settings } = useStore();
  const [period, setPeriod] = useState(12);
  const [selection, select] = useState("PMP-001");
  const r = summarize(
    { ...data, assets: processAssets(data.assets) },
    settings,
    { facility: "", category: "", period },
  );
  const asset = r.assets.find((a) => a.id === selection) ?? r.assets[0];
  return (
    <>
      <div className="toolbar">
        <h1>Monitoring</h1>
        <select
          aria-label="Equipment"
          value={asset?.id ?? ""}
          onChange={(e) => select(e.target.value)}
        >
          {r.assets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.id} · {a.name} · {a.condition}
            </option>
          ))}
        </select>
        <select
          aria-label="Observation period"
          value={period}
          onChange={(e) => setPeriod(Number(e.target.value))}
        >
          {[12, 6, 3].map((n) => (
            <option key={n} value={n}>
              Last {n} months
            </option>
          ))}
        </select>
      </div>
      <Strip r={r} />
      {asset ? (
        <div className="system">
          <Schematic assets={r.assets} selected={asset.id} choose={select} />
          <Inspector asset={asset} result={r} period={period} />
        </div>
      ) : (
        <p>No process equipment available.</p>
      )}
    </>
  );
}
