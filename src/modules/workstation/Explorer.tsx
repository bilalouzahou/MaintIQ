import { Equipment } from "../../components/visual/Equipment";
import {
  Condition,
  Focus,
  Timeline,
} from "../../components/visual/Instruments";
import { Bridge, useScope } from "../studio/Bridge";
import { compliance, score, priority } from "../../engineering/safety";
import { useState } from "react";
import { defaultLimits, Asset, specs } from "../../models";
import { asOf } from "../../app/config";
import { useStore, commit } from "../../store";
import { energy, classify } from "../../engineering";
import { sum, reliability } from "../../engineering/reliability";
import { months } from "../../app/config";
import {
  Field,
  Editor,
  Tabs,
  Filter,
  Grid,
  replace,
  value,
  tag,
} from "./Shared";
import { Monitoring } from "./Monitoring";
const categories = Asset.shape.category.options;
const filters = {
  category: categories,
  status: Asset.shape.status.options,
  criticality: Asset.shape.criticality.options,
  condition: Asset.shape.condition.options,
};
function TechnicalFields({ a }: { a?: Asset }) {
  const [category, set] = useState(a?.category ?? categories[0]);
  return (
    <>
      <Field
        name="category"
        label="Category"
        items={categories}
        initial={category}
        change={(v) => set(v as Asset["category"])}
      />
      {specs[category].map((name, i) => (
        <Field
          key={category + i}
          name={"spec" + i}
          label={name}
          type="number"
          initial={category === a?.category ? a.values[i] : undefined}
        />
      ))}
    </>
  );
}
function AssetEditor({ a, done }: { a?: Asset; done: (id: string) => void }) {
  const d = useStore((s) => s.data);
  return (
    <Editor
      label={a ? "Edit asset" : "New asset"}
      title={a?.name ?? "Register equipment"}
      save={(get) => {
        const category = get("category") as Asset["category"];
        const ratedKW = +get("ratedKW");
        const row = Asset.parse({
          id: get("id"),
          name: get("name"),
          category,
          manufacturer: get("manufacturer"),
          model: get("model"),
          location: get("location"),
          installed: get("installed"),
          facilityId: get("facilityId"),
          status: get("status"),
          criticality: get("criticality"),
          condition: get("condition"),
          ratedKW,
          values: specs[category].map((_, i) => +get("spec" + i)),
          limits: a?.limits ?? defaultLimits(ratedKW),
        });
        if (!a && d.assets.some((x) => x.id === row.id))
          throw Error("Asset ID already exists");
        commit({ ...d, assets: replace(d.assets, row) });
        done(row.id);
      }}
    >
      <Field name="id" label="Asset ID" locked={!!a} initial={a?.id} />
      <Field name="name" label="Name" initial={a?.name} />
      <Field
        name="manufacturer"
        label="Manufacturer"
        initial={a?.manufacturer}
      />
      <Field name="model" label="Model" initial={a?.model} />
      <Field
        name="installed"
        type="date"
        max={asOf}
        label="Installation date"
        initial={a?.installed}
      />
      <Field
        name="facilityId"
        label="Facility"
        items={d.facilities}
        initial={a?.facilityId}
      />
      <Field name="location" label="Location" initial={a?.location} />
      <Field
        name="ratedKW"
        label="Rated electrical input (kW)"
        type="number"
        initial={a?.ratedKW}
      />
      <Field
        name="status"
        label="Operating status"
        items={filters.status}
        initial={a?.status}
      />
      <Field
        name="criticality"
        label="Criticality"
        items={filters.criticality}
        initial={a?.criticality}
      />
      <Field
        name="condition"
        label="Assessed condition"
        items={filters.condition}
        initial={a?.condition}
      />
      <TechnicalFields a={a} />
    </Editor>
  );
}
function Profile({ a, done }: { a: Asset; done: (id: string) => void }) {
  const d = useStore((s) => s.data);
  const initial = useScope(3);
  const [tab, set] = useState(initial.tab);
  const limits = useStore((s) => s.settings.risk);
  const matches = (r: { assetId: string }) => r.assetId === a.id;
  const linked = Object.values(d).some((rows) =>
    rows.some((r) => "assetId" in r && matches(r)),
  );
  const logs = d.energy.filter(matches);
  const report = reliability(d, [a], months);
  return (
    <article>
      <div className="toolbar">
        <AssetEditor a={a} done={done} />
        {linked ? (
          <small>Deletion locked · linked records</small>
        ) : (
          <Editor
            label="Delete"
            title="Delete equipment?"
            action="Delete"
            save={() =>
              commit({ ...d, assets: d.assets.filter((x) => x.id !== a.id) })
            }
          >
            <p>Remove {a.id} from the registry?</p>
          </Editor>
        )}
      </div>
      <Focus asset={a}>
        <Bridge id={a.id} />
      </Focus>
      <Tabs
        names={[
          "Technical profile",
          "Monitoring",
          "History",
          "Safety and energy",
        ]}
        index={tab}
        set={set}
      />
      {tab === 0 && (
        <>
          <h2>Synthetic specifications</h2>
          <Grid
            headers={["Parameter", "Value"]}
            rows={[
              ["Category", a.category],
              ["Manufacturer", a.manufacturer],
              ["Model", a.model],
              ["Installed", a.installed],
              [
                "Facility",
                d.facilities.find((f) => f.id === a.facilityId)?.name,
              ],
              ["Location", a.location],
              ["Operating status", a.status],
              ["Criticality", a.criticality],
              ["Rated electrical input", value(a.ratedKW, "kW")],
              [
                "Logged hours · " + logs.length + " months",
                value(logs.length ? sum(logs, (e) => e.hours) : null, "h"),
              ],
              ...specs[a.category].map((name, i) => [
                name.split(" (")[0],
                value(a.values[i], name.split("(")[1].slice(0, -1)),
              ]),
              ["MTBF", value(report.mtbf, "h")],
              ["MTTR", value(report.mttr, "h")],
            ]}
          />
        </>
      )}
      {tab === 1 && <Monitoring a={a} />}
      {tab === 2 && (
        <>
          <Timeline
            title="Asset history"
            items={[
              ...d.failures
                .filter(matches)
                .map((f) => ({
                  date: f.date,
                  label: "Failure",
                  detail: f.cause,
                })),
              ...d.orders
                .filter(matches)
                .map((o) => ({
                  date: o.date,
                  label: o.id,
                  detail: o.type + " · " + o.status,
                })),
            ]}
          />
          <h2>Interventions</h2>
          <Grid
            headers={[
              "Start",
              "Order",
              "Type",
              "Status",
              "Resolution",
              "Repair",
              "Downtime",
              "Cost",
            ]}
            rows={d.orders
              .filter(matches)
              .map((o) => [
                o.start ?? o.planned,
                o.id,
                o.type,
                o.status,
                o.notes,
                value(o.repairH, "h"),
                value(o.downtimeH, "h"),
                value(o.costEUR, "€"),
              ])}
          />
          <h2>Failures</h2>
          <Grid
            headers={["Date", "Cause", "Order"]}
            rows={d.failures
              .filter(matches)
              .map((f) => [f.date, f.cause, f.orderId])}
          />
          <h2>Maintenance schedule</h2>
          <Grid
            headers={["Due", "Task", "Status"]}
            rows={d.tasks
              .filter(matches)
              .sort((x, y) => x.due.localeCompare(y.due))
              .map((t) => [
                t.due,
                t.task,
                t.completed ? "Completed" : t.due < asOf ? "Overdue" : "Open",
              ])}
          />
        </>
      )}
      {tab === 3 && (
        <>
          <h2>Hazards</h2>
          <Grid
            headers={["ID", "Description", "Initial", "Residual", "Assessment"]}
            rows={d.hazards.filter(matches).map((h) => {
              const r = d.risks.find((r) => r.hazardId === h.id)!;
              return [
                h.id,
                h.description,
                ...[r, r.residual].map(
                  (p) => score(p) + " · " + classify(score(p), limits),
                ),
                h.status,
              ];
            })}
          />
          <h2>FMEA</h2>
          <Grid
            headers={[
              "Mode",
              "Severity",
              "Occurrence",
              "Detection",
              "Initial RPN",
              "Residual RPN",
            ]}
            rows={d.fmea
              .filter(matches)
              .map((f) => [
                f.mode,
                f.severity,
                f.occurrence,
                f.detection,
                priority(f),
                priority(f.revised),
              ])}
          />
          <h2>Failed inspection items</h2>
          <Grid
            headers={["Inspection", "Date", "Finding"]}
            rows={d.inspections
              .filter(matches)
              .flatMap((i) =>
                compliance(i.items).failed.map((x) => [i.id, i.date, x.label]),
              )}
          />
          <h2>Corrective and preventive actions</h2>
          <Grid
            headers={["Source", "Action", "Status"]}
            rows={d.actions
              .filter(matches)
              .map((x) => [x.sourceId, x.action, x.status])}
          />
          <h2>Estimated consumption</h2>
          <Grid
            headers={["Month", "Hours", "Load", "Energy"]}
            rows={logs.map((e) => [
              e.month,
              value(e.hours, "h"),
              value(e.factor),
              value(energy(e.inputKW ?? a.ratedKW, e.factor, e.hours), "kWh"),
            ])}
          />
        </>
      )}
    </article>
  );
}
export function Explorer() {
  const scopeFromStudio = useScope(3);
  const d = useStore((s) => s.data);
  const [id, select] = useState(scopeFromStudio.id),
    [q, search] = useState(""),
    [scope, change] = useState<Record<string, string>>({});
  const rows = d.assets.filter(
    (a) =>
      Object.entries(scope).every(
        ([key, v]) => !v || a[key as keyof Asset] === v,
      ) &&
      [a.id, a.name, a.model, a.manufacturer, a.location]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const a = rows.find((r) => r.id === id) ?? rows[0];
  function done(id: string) {
    search("");
    change({});
    select(id);
  }
  return (
    <div className="desk">
      <h1>Asset Explorer</h1>
      <div className="toolbar">
        <input
          placeholder="Search equipment"
          aria-label="Search equipment"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        {Object.entries({ facilityId: d.facilities, ...filters }).map(
          ([key, items]) => (
            <Filter
              key={key}
              label={
                key === "facilityId"
                  ? "facilities"
                  : key === "category"
                    ? "categories"
                    : key === "status"
                      ? "statuses"
                      : key === "criticality"
                        ? "criticalities"
                        : "conditions"
              }
              items={items}
              selected={scope[key] ?? ""}
              set={(v) => change({ ...scope, [key]: v })}
            />
          ),
        )}
        <AssetEditor done={done} />
      </div>
      <div className="registry gallery">
        <article>
          <h2>Equipment · {rows.length}</h2>
          <div className="tiles">
            {rows.map((r) => (
              <button
                className="station"
                key={r.id}
                aria-pressed={r === a}
                onClick={() => select(r.id)}
              >
                <Equipment asset={r} />
                {tag(r.id)}
                <small>{r.name}</small>
                <Condition asset={r} />
              </button>
            ))}
          </div>
        </article>
        {a ? (
          <Profile key={a.id} a={a} done={done} />
        ) : (
          <p>No matching equipment.</p>
        )}
      </div>
    </div>
  );
}
