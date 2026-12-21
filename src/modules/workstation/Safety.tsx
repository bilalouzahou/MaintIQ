import { RiskMap } from "./Hazards";
import { Detail } from "../../components/visual/Instruments";
import { Bridge, useScope } from "../studio/Bridge";
import { useState } from "react";
import { useStore } from "../../store";
import { levels } from "../../engineering";
import { compliance, overview, late } from "../../engineering/safety";
import { categories, statuses } from "../../models";
import { Actions, Linked } from "./Actions";
import { HazardEditor, Hazards } from "./Hazards";
import { Reports, Inspections, ReportEditor } from "./Investigations";
import { Grid, Tabs, Filter, tag, value } from "./Shared";
const tabs = [
  "Risk overview",
  "Hazard register",
  "Incidents and near misses",
  "Safety inspections",
  "Corrective actions",
];
export function Safety() {
  const scopeFromStudio = useScope(4);
  const { data: d, settings } = useStore();
  const [tab, set] = useState(scopeFromStudio.tab),
    [asset, select] = useState(scopeFromStudio.id),
    [query, search] = useState(""),
    [filter, apply] = useState("");
  const match = (r: { assetId: string }) =>
    (!asset || r.assetId === asset) &&
    JSON.stringify(r).toLowerCase().includes(query.toLowerCase());
  const o = overview(d, settings.risk, asset);
  const items = [
    [],
    categories,
    ["Incident", "Near miss", "Reported", "Investigating", "Closed"],
    ["Incomplete", "Failed", "Complete"],
    [...statuses, "Overdue"],
  ][tab];
  return (
    <div className="desk">
      <h1>Safety &amp; Risk</h1>
      <Bridge id={asset} />
      <Tabs
        names={tabs}
        index={tab}
        set={(i) => {
          set(i);
          search("");
          apply("");
        }}
      />
      <div className="toolbar">
        <Filter
          label="equipment"
          items={d.assets.map((a) => a.id)}
          selected={asset}
          set={select}
        />
        {tab > 0 && (
          <>
            <input
              placeholder="Search records"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <Filter
              label={tab === 1 ? "categories" : "records"}
              selected={filter}
              items={items}
              set={apply}
            />
          </>
        )}
        {tab === 1 && <HazardEditor asset={asset} />}
        {(tab === 2 || tab === 3) && (
          <ReportEditor asset={asset} inspection={tab === 3} key={tab} />
        )}
      </div>
      {!tab && (
        <>
          <article>
            <RiskMap rows={d.hazards.filter(match)} />
          </article>
          <Detail title="Safety indicators and compliance">
            <div className="strip">
              {Object.entries({
                Hazards: o.hazards,
                "High or critical · initial": o.high,
                "High or critical · residual": o.remaining,
                "Open incidents": o.open,
                "Near misses": o.near,
                "Inspections complete": o.completed,
                "Checklist completion": value(o.completion, "%"),
                "Assessed compliance": value(o.percent, "%"),
                "Overdue actions": o.overdue,
              }).map(([k, v]) => (
                <div key={k}>
                  {k}
                  <b>{v}</b>
                </div>
              ))}
            </div>
          </Detail>
          <article>
            <h2>Risk distribution</h2>
            <p>
              Residual counts include projections. Operations uses initial
              ratings until assessment verification. Compliance covers assessed
              applicable checks only.
            </p>
            <Grid
              headers={["Classification", "Initial", "Residual"]}
              rows={levels.map((l) => [
                <span data-state={l}>{l}</span>,
                ...[o.initial, o.residual].map((arr) => {
                  const count = arr.filter((v) => v === l).length;
                  return (
                    <>
                      {count} <progress max={arr.length || 1} value={count} />
                    </>
                  );
                }),
              ])}
            />
            <h2>Mechanical investigations</h2>
            <p>
              Simulated evidence only. Guarding has no professional
              certification. Review the assessment for exposure, control
              evidence and residual justification.
            </p>
            <Hazards
              rows={d.hazards.filter(
                (h) => ["HZ-5", "HZ-0"].includes(h.id) && match(h),
              )}
            />
          </article>
        </>
      )}
      {tab > 0 && (
        <article>
          <h2>{tabs[tab]}</h2>
          {tab === 1 && (
            <RiskMap
              register
              rows={d.hazards
                .filter(match)
                .filter((h) => !filter || filter === h.category)}
            />
          )}
          {tab === 1 && (
            <Hazards
              rows={d.hazards
                .filter(match)
                .filter((h) => !filter || filter === h.category)}
            />
          )}
          {tab === 2 && (
            <Reports
              rows={d.incidents
                .filter(match)
                .filter(
                  (i) =>
                    !filter ||
                    filter === i.status ||
                    filter === (i.nearMiss ? "Near miss" : "Incident"),
                )}
            />
          )}
          {tab === 3 && (
            <Inspections
              rows={d.inspections.filter(match).filter((i) => {
                const c = compliance(i.items);
                return (
                  !filter ||
                  (filter === "Failed"
                    ? c.failed.length > 0
                    : c.complete === (filter === "Complete"))
                );
              })}
            />
          )}
          {tab === 4 && (
            <>
              <p>
                Assign actions from hazards, identified causes, failed checks or
                the failure list below. Manage FMEA recommendations in
                Reliability Lab. Implementation ends deadline tracking.
                Verification requires a review.
              </p>
              <Actions
                rows={d.actions
                  .filter(match)
                  .filter(
                    (a) =>
                      !filter ||
                      a.status === filter ||
                      (filter === "Overdue" && late(a)),
                  )}
              />
              <details>
                <summary>Assign actions to equipment failures</summary>
                <Grid
                  headers={["Failure", "Equipment", "Cause", "Actions"]}
                  rows={d.failures.filter(match).map((f) => [
                    f.id,
                    tag(f.assetId),
                    f.cause,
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
              </details>
            </>
          )}
        </article>
      )}
    </div>
  );
}
