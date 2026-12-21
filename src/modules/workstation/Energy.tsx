import { Equipment } from "../../components/visual/Equipment";
import { Path, Focus, Detail } from "../../components/visual/Instruments";
import { Bridge, useScope } from "../studio/Bridge";
import { useState } from "react";
import { months } from "../../app/config";
import { useStore } from "../../store";
import { specs, type Asset } from "../../models";
import {
  groups,
  totals,
  estimate,
  resolve,
  potential,
  designPoint,
} from "../../engineering/sustainability";
import { reliability } from "../../engineering/reliability";
import { Filter, Grid, Tabs, tag, value } from "./Shared";
import { Exposure } from "./Monitoring";
import { ScenarioForm, Opportunities } from "./Scenarios";
import { Button } from "../../components/ui/button";

function Context({ a, period }: { a: Asset; period: string[] }) {
  const d = useStore((s) => s.data);
  const r = reliability(d, [a], period),
    point = designPoint(a);
  const match = (x: { assetId: string }) => x.assetId === a.id;
  return (
    <article>
      <h2>
        {tag(a.id)} · {a.name} · {a.condition}
      </h2>
      <p>
        {point.label} = {value(point.n, point.u)} · Assumes simultaneous rated
        conditions.
      </p>
      <p>
        Electrical rating {value(a.ratedKW, "kW")} ·{" "}
        {specs[a.category].map((k, i) => k + " " + a.values[i]).join(" · ")}
      </p>
      <details>
        <summary>
          Maintenance and reliability · {r.orders.length} orders ·{" "}
          {r.failures.length} failures · {value(r.downtime, "h downtime")} ·{" "}
          {value(r.availability, "% available")}
        </summary>
        <Grid
          headers={["Order", "Status", "Downtime", "Cost"]}
          rows={r.orders.map((o) => [
            o.id,
            o.status,
            value(o.downtimeH, "h"),
            value(o.costEUR, "EUR"),
          ])}
        />
        <p>
          MTBF {value(r.mtbf, "h")} · MTTR {value(r.mttr, "h")} ·{" "}
          {r.failures.map((f) => f.cause).join(", ")}
        </p>
      </details>
      <details>
        <summary>
          Review before changes · {d.hazards.filter(match).length} hazards ·{" "}
          {d.fmea.filter(match).length} failure modes ·{" "}
          {d.actions.filter(match).length} actions
        </summary>
        <Grid
          headers={["Record", "Finding or action", "State"]}
          rows={[
            ...d.hazards
              .filter(match)
              .map((h) => [h.id, h.description, "Hazard"]),
            ...d.fmea.filter(match).map((f) => [f.id, f.mode, "FMEA"]),
            ...d.actions.filter(match).map((x) => [x.id, x.action, x.status]),
            ...d.incidents
              .filter(match)
              .map((i) => [
                i.id,
                i.nearMiss ? "Near miss" : "Incident",
                i.status,
              ]),
          ]}
        />
      </details>
    </article>
  );
}

export function Energy() {
  const scopeFromStudio = useScope(3);
  const { data: d, settings: s } = useStore();
  const [tab, view] = useState(scopeFromStudio.tab),
    [facility, site] = useState(""),
    [category, kind] = useState(""),
    [id, select] = useState(scopeFromStudio.id),
    [windowSize, range] = useState("12"),
    [editing, edit] = useState("");
  const options = d.assets.filter(
    (a) =>
      (!facility || a.facilityId === facility) &&
      (!category || a.category === category),
  );
  const assets = options.filter((a) => !id || a.id === id),
    a = assets[0];
  const byId = new Map(assets.map((x) => [x.id, x]));
  const period = months.slice(-Number(windowSize));
  const rows = d.energy
    .filter((e) => byId.has(e.assetId) && period.includes(e.month))
    .map((e) => estimate(e, byId.get(e.assetId)!, s));
  const t = totals(rows),
    equipment = groups(rows, "assetId"),
    monthly = groups(rows, "month");
  const cases = d.scenarios
      .filter((x) => byId.has(x.assetId))
      .map((x) => resolve(d, s, x)),
    p = potential(cases);
  const carbon = tab === 1;
  const focus = (v: string) => {
    select(v);
    edit("");
  };
  function chart(title: string, key: "kWh" | "eur" | "kg") {
    const max = Math.max(...monthly.map((r) => r[key])) || 1;
    return (
      <article>
        <h2>{title}</h2>
        {period.map((m) => {
          const r = monthly.find((x) => x.id === m);
          return (
            <div key={m} className="flex items-center justify-between gap-3">
              <span>{m}</span>
              {r ? (
                <>
                  <progress
                    className="min-w-0 flex-1"
                    max={max}
                    value={r[key]}
                  />
                  {value(r[key])}
                </>
              ) : (
                "No log"
              )}
            </div>
          );
        })}
      </article>
    );
  }
  function comparison(key: "assetId" | "facility" | "category", title: string) {
    const list = groups(rows, key);
    return (
      <article>
        <h2>{title}</h2>
        <Grid
          headers={[
            "Group",
            carbon ? "kg CO₂e" : "kWh",
            "Share",
            "Cumulative",
            "Hours",
            "Load",
            "EUR",
            carbon ? "kWh" : "kg CO₂e",
          ]}
          rows={list.map((r) => [
            key === "assetId" ? (
              <button onClick={() => focus(r.id)}>{tag(r.id)}</button>
            ) : key === "facility" ? (
              d.facilities.find((f) => f.id === r.id)?.name
            ) : (
              r.id
            ),
            value(carbon ? r.kg : r.kWh),
            value(carbon && !t.kg ? null : r.share, "%"),
            <>
              {value(carbon && !t.kg ? null : r.cumulative, "%")}{" "}
              {r.cumulative !== null && (!carbon || t.kg > 0) && (
                <progress max={100} value={r.cumulative} />
              )}
            </>,
            value(r.hours),
            value(r.load, "%"),
            value(r.eur),
            value(carbon ? r.kWh : r.kg),
          ])}
        />
      </article>
    );
  }
  return (
    <div className="desk">
      <h1>Energy &amp; Environment</h1>
      <Bridge id={id} />
      <Tabs
        names={[
          "Energy performance",
          "Carbon emissions",
          "Efficiency analysis",
          "Improvement opportunities",
        ]}
        index={tab}
        set={(v) => {
          view(v);
          edit("");
        }}
      />
      <div className="toolbar">
        <Filter
          label="facilities"
          items={d.facilities}
          selected={facility}
          set={(v) => {
            site(v);
            focus("");
          }}
        />
        <Filter
          label="categories"
          items={Object.keys(specs)}
          selected={category}
          set={(v) => {
            kind(v);
            focus("");
          }}
        />
        <Filter
          label="assets"
          items={options.map((x) => ({
            id: x.id,
            name: x.id + " · " + x.name,
          }))}
          selected={id || (tab === 2 ? (a?.id ?? "") : "")}
          set={focus}
          all={tab !== 2}
        />
        {tab < 2 && (
          <Filter
            label="period"
            items={["12", "6", "3", "1"].map((id) => ({
              id,
              name: "Last " + id + " mo",
            }))}
            selected={windowSize}
            set={range}
            all={false}
          />
        )}
      </div>
      {!a ? (
        <p>No matching equipment.</p>
      ) : tab < 2 ? (
        <>
          {equipment.length > 0 && (
            <article>
              <h2>
                {carbon
                  ? "Emissions by electrical load"
                  : "Electricity distribution"}{" "}
                · {id ? "Equipment" : "Top four loads"}
              </h2>
              <div className="power-map technical-stage">
                <div>
                  <small>Estimated input</small>
                  <strong>{value(t.kWh, "kWh")}</strong>
                  {carbon && <p>× {s.factor} kg CO₂e/kWh</p>}
                  {id && (
                    <button className="badge" onClick={() => focus("")}>
                      Clear asset filter
                    </button>
                  )}
                </div>
                <div>
                  {equipment.slice(0, 4).map((group, i, list) => {
                    const machine = byId.get(group.id);
                    if (!machine) return null;
                    const amount = carbon ? group.kg : group.kWh,
                      total = carbon ? t.kg : t.kWh;
                    const y = 50 + (list.length - 1 - 2 * i) * 50;
                    return (
                      <button
                        key={machine.id}
                        title={machine.name}
                        onClick={() => (id ? view(2) : focus(machine.id))}
                      >
                        <svg
                          className="branch"
                          viewBox="0 0 120 100"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <Path
                            energy
                            running={
                              machine.status === "Operational" && amount > 0
                            }
                            d={`M0 ${y} C60 ${y} 60 50 120 50`}
                          />
                        </svg>
                        <Equipment asset={machine} />
                        <span>
                          {group.id}
                          <small>{machine.name}</small>
                        </span>
                        <span>
                          <b>{value(amount, carbon ? "kg CO₂e" : "kWh")}</b>
                          <progress value={amount} max={total || 1} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <small>
                Bars show share of filtered total. Paths indicate simulated
                operation only. Select equipment to{" "}
                {id ? "model an improvement" : "inspect its logs"}.
              </small>
            </article>
          )}
          <div className="strip">
            <div>
              Estimated consumption
              <b>{value(rows.length ? t.kWh : null, "kWh")}</b>
            </div>
            <div>
              Electricity cost<b>{value(rows.length ? t.eur : null, "EUR")}</b>
            </div>
            <div>
              Indirect emissions
              <b>{value(rows.length ? t.kg : null, "kg CO₂e")}</b>
            </div>
            <div>
              Largest contributor
              <b>{(carbon ? t.kg : t.kWh) > 0 ? tag(equipment[0].id) : "—"}</b>
            </div>
          </div>
          <p>
            Simulated estimates · {rows.length} asset-months recorded for{" "}
            {assets.length} assets. Missing logs excluded. Electrical input ×
            average load × hours. Load weighted by rated input × hours. Select
            equipment to inspect or log a month.
          </p>
          {carbon && (
            <article>
              <h2>Electricity-related indirect emissions</h2>
              <p>
                kWh × {s.factor} kg CO₂e/kWh · {s.source} · {s.year} ·{" "}
                {s.region} · {s.basis}. Configure in Settings. Synthetic
                defaults. This estimate excludes other sources and cannot serve
                as an organizational inventory.
              </p>
            </article>
          )}
          {id && (
            <>
              <Context a={a} period={period} />
              <article>
                <Exposure key={id} a={a} />
                <Grid
                  headers={[
                    "Month",
                    "Input (kW)",
                    "Load",
                    "Hours",
                    "kWh",
                    "EUR/kWh",
                    "EUR",
                    "kg CO₂e",
                    "Source",
                    "Assumptions",
                  ]}
                  rows={rows.map((r) => [
                    r.month,
                    value(r.power),
                    value(r.factor * 100, "%"),
                    value(r.hours),
                    value(r.kWh),
                    r.tariff,
                    value(r.eur),
                    value(r.kg),
                    r.source ?? "Synthetic operating log",
                    r.assumptions ?? "Constant average electrical load",
                  ])}
                />
              </article>
            </>
          )}
          <div className="grid gap-3 lg:grid-cols-2">
            {chart("Monthly consumption (kWh)", "kWh")}
            {carbon
              ? chart("Monthly emissions (kg CO₂e)", "kg")
              : chart("Monthly cost (EUR)", "eur")}
          </div>
          {comparison("assetId", "Equipment Pareto")}
          <Detail title="Facility and category breakdown">
            {comparison("facility", "Facilities")}
            {comparison("category", "Equipment categories")}
          </Detail>
        </>
      ) : tab === 2 ? (
        <>
          <div className="pair">
            <Focus asset={a} />
            <Context a={a} period={months} />
          </div>
          {editing && (
            <Button variant="outline" onClick={() => edit("")}>
              Start new scenario
            </Button>
          )}
          <ScenarioForm
            key={a.id + ":" + editing}
            a={a}
            row={d.scenarios.find((x) => x.id === editing)}
            done={() => {
              view(3);
              edit("");
            }}
          />
        </>
      ) : (
        <>
          <div className="strip">
            <div>
              Potential annual savings<b>{value(p.kWh, "kWh")}</b>
            </div>
            <div>
              Annual net savings<b>{value(p.net, "EUR")}</b>
            </div>
            <div>
              Annual avoided emissions<b>{value(p.kg, "kg CO₂e")}</b>
            </div>
          </div>
          <p>
            One proposal per asset with the highest positive net savings and
            reduced energy. Implemented and verified projects excluded.
          </p>
          <Button variant="outline" onClick={() => view(2)}>
            New scenario
          </Button>
          <Opportunities
            cases={cases}
            edit={(x) => {
              select(x.assetId);
              edit(x.id);
              view(2);
            }}
          />
        </>
      )}
    </div>
  );
}
