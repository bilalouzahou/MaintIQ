import { Detail } from "../../components/visual/Instruments";
import { Equipment } from "../../components/visual/Equipment";
import { useState } from "react";
import {
  Activity,
  Factory,
  Boxes,
  TriangleAlert,
  BellRing,
  Zap,
  ShieldAlert,
  Waypoints,
  ChartSpline,
  ListFilter,
} from "lucide-react";
import { Trend, Distribution } from "../../components/charts/Charts";
import { useStore } from "../../store";
import { levels } from "../../engineering";
import { summarize } from "./summary";
import { Inspector, type Result } from "./Inspector";
import { Logs } from "./Logs";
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
function Trends({ r }: { r: Result }) {
  return (
    <>
      <Detail title="Supporting indicators and estimates">
        <article className="readings">
          {Object.entries({
            MTBF: quantity(format(r.mtbf), "h"),
            MTTR: quantity(format(r.mttr), "h"),
            "Under maintenance": r.assets.filter(
              (a) => a.status === "Maintenance",
            ).length,
            "Open incidents": r.open,
            "Pending actions": r.pending,
            "Est. consumption": quantity(format(r.total, 6), "kWh"),
            "Est. cost": (
              <>
                <span className="unit">€</span>
                {format(r.cost)}
              </>
            ),
            "Est. emissions":
              r.carbon !== null && r.carbon >= 1000
                ? quantity(format(r.carbon / 1000), "t CO₂e")
                : quantity(format(r.carbon, 6), "kg CO₂e"),
            "Potential annual savings": quantity(format(r.annual, 6), "kWh"),
          }).map(([name, value]) => (
            <div
              key={name}
              title={
                name === "Est. emissions"
                  ? format(r.carbon, 6) + " kg CO₂e"
                  : undefined
              }
            >
              {name}
              <b>{value}</b>
            </div>
          ))}
        </article>
      </Detail>
      <div className="charts">
        <Trend
          title="Estimated energy"
          metric="kWh"
          unit="kWh"
          color="var(--accent)"
          data={r.history}
        />
        <Distribution
          title="Equipment condition"
          labels={["Normal", "Watch", "Critical"]}
          values={r.assets.map((a) => a.condition)}
          unit="Assets"
        />
        <Trend
          title="Maintenance activity"
          data={r.history}
          metric="orders"
          unit="Orders"
          color="var(--air)"
        />
        <Trend
          title="Equipment downtime"
          data={r.history}
          metric="downtime"
          unit="Hours"
          color="#ee9e28"
        />
        <Trend
          title="Estimated emissions"
          metric="carbon"
          unit="kg CO₂e"
          color="var(--accent)"
          data={r.history}
        />
        <Distribution
          title="Safety risk"
          labels={levels}
          values={r.risks.map((a) => a.level)}
          unit="Hazards"
        />
      </div>
    </>
  );
}
export function Dashboard() {
  const { data, settings } = useStore();
  const [facility, F] = useState(""),
    [category, C] = useState(""),
    [equipment, E] = useState(""),
    [period, P] = useState(12);
  const [selection, select] = useState("PMP-001");
  const [tab, setTab] = useState("System view");
  const scope = data.assets.filter(
    (a) => !facility || a.facilityId === facility,
  );
  const r = summarize(data, settings, {
    facility,
    category,
    equipment,
    period,
  });
  const asset = r.assets.find((a) => a.id === selection) ?? r.assets[0];
  function inspect(id: string) {
    select(id);
    setTab("System view");
    window.scrollTo(0, 0);
  }
  const critical = r.assets.filter((a) => a.condition === "Critical");
  return (
    <>
      <div className="toolbar">
        <h1>Operations Center</h1>
        <label>
          <Factory />
          <select
            aria-label="Facility"
            value={facility}
            onChange={(e) => {
              F(e.target.value);
              C("");
              E("");
            }}
          >
            <option value="">All facilities</option>
            {data.facilities.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => {
            C(e.target.value);
            E("");
          }}
        >
          <option value="">All categories</option>
          {[...new Set(scope.map((a) => a.category))].sort().map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Equipment"
          value={equipment}
          onChange={(e) => E(e.target.value)}
        >
          <option value="">All equipment</option>
          {scope
            .filter((a) => !category || a.category === category)
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.id} · {a.name}
              </option>
            ))}
        </select>
        <select
          aria-label="Observation period"
          value={period}
          onChange={(e) => P(Number(e.target.value))}
        >
          {[12, 6, 3].map((n) => (
            <option key={n} value={n}>
              Last {n} months
            </option>
          ))}
        </select>
      </div>
      <Strip r={r} />
      <div className="tabs">
        {[Waypoints, ChartSpline, ListFilter].map((Icon, i) => {
          const title = ["System view", "Trends", "Asset attention"][i];
          return (
            <button
              key={title}
              aria-pressed={tab === title}
              onClick={() => setTab(title)}
            >
              <Icon />
              {title}
            </button>
          );
        })}
        <span>Critical assets</span>
        {critical.map((a) => (
          <button
            className="tag"
            key={a.id}
            data-state="Critical"
            onClick={() => inspect(a.id)}
          >
            <i />
            {a.id}
          </button>
        ))}
        {!critical.length && "None"}
      </div>
      {tab === "System view" && asset && (
        <>
          <div className="system">
            <Schematic assets={r.assets} selected={asset.id} choose={select} />
            <Inspector asset={asset} result={r} period={period} />
          </div>
          <Logs r={r} period={period} choose={inspect} />
        </>
      )}
      {tab === "Trends" && <Trends r={r} />}
      {tab === "Asset attention" && (
        <article>
          <h2>Assets requiring attention</h2>
          <div className="overflow-auto">
            <table>
              <thead>
                <tr>
                  {[
                    "Asset",
                    "Equipment",
                    "Status",
                    "Condition",
                    "Overdue since",
                  ].map((t) => (
                    <th key={t}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {r.attention.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <button
                        className="miniature"
                        onClick={() => inspect(a.id)}
                      >
                        <Equipment asset={a} />
                        <span className="asset-id">{a.id}</span>
                      </button>
                    </td>
                    <td>{a.name}</td>
                    <td>{a.status}</td>
                    <td data-state={a.condition}>{a.condition}</td>
                    <td>
                      {r.overdue.find((t) => t.assetId === a.id)?.due ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!r.attention.length && <p>No assets require attention</p>}
          </div>
        </article>
      )}
      <p className="note">
        Period applies to reliability, energy, measurements and events.
        Conditions and deadlines reflect 31 Dec 2025. Savings use the full year.
        Emission factor source — {settings.source}.
      </p>
    </>
  );
}
