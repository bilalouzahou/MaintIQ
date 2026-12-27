import { processAssets } from "../../app/navigation";
import { ProcessFilter } from "./ProcessFilter";
import { useNavigate } from "react-router-dom";
import { Equipment } from "../../components/visual/Equipment";
import { Path } from "../../components/visual/Instruments";
import { useState } from "react";
import { months } from "../../app/config";
import { useStore } from "../../store";
import {
  groups,
  totals,
  estimate,
  resolve,
  potential,
} from "../../engineering/sustainability";
import { value, tag } from "./Shared";
export function Energy() {
  const { data: d, settings: s } = useStore();
  const navigate = useNavigate();
  const [id, focus] = useState("");
  const [windowSize, range] = useState("12");
  const options = processAssets(d.assets);
  const assets = options.filter((a) => !id || a.id === id);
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
  function chart(title: string, key: "kWh") {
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
  return (
    <div className="desk">
      <div className="toolbar">
        <h1>Energy</h1>
        <ProcessFilter
          assets={options}
          id={id}
          select={focus}
          span={windowSize}
          range={range}
        />
      </div>
      <div className="strip">
        <div>
          Rated input
          <b>
            {value(
              assets.reduce((n, a) => n + a.ratedKW, 0),
              "kW",
            )}
          </b>
        </div>
        <div>
          Est. consumption<b>{value(rows.length ? t.kWh : null, "kWh")}</b>
        </div>
        <div>
          Operating cost<b>{value(rows.length ? t.eur : null, "€")}</b>
        </div>
        <div>
          Largest load<b>{t.kWh ? tag(equipment[0].id) : "—"}</b>
        </div>
        <div>
          Potential savings<b>{value(p.kWh, "kWh/year")}</b>
        </div>
        <div>
          Net savings<b>{value(p.net, "€/year")}</b>
        </div>
      </div>
      <p>
        Simulated input × load × hours · {rows.length} of{" "}
        {assets.length * period.length} monthly logs. Annual savings use the
        best positive net proposal per asset with reduced energy.
      </p>
      <div className="charts">
        {equipment.length > 0 && (
          <article>
            <h2>
              Electricity distribution · {id ? "Equipment" : "Top four loads"}
            </h2>
            <div className="power-map technical-stage">
              <div>
                <small>Estimated input</small>
                <strong>{value(t.kWh, "kWh")}</strong>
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
                  const amount = group.kWh,
                    total = t.kWh;
                  const y = 50 + (list.length - 1 - 2 * i) * 50;
                  return (
                    <button
                      key={machine.id}
                      title={machine.name}
                      onClick={() =>
                        id
                          ? navigate(
                              "/studio?mode=energy&asset=" +
                                encodeURIComponent(id),
                            )
                          : focus(machine.id)
                      }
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
                        <b>{value(amount, "kWh")}</b>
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
              {id ? "model an improvement" : "inspect monthly use"}.
            </small>
          </article>
        )}
        {chart("Monthly consumption · kWh", "kWh")}
      </div>
      {!id && (
        <article>
          <h2>Equipment comparison · estimated consumption</h2>
          {equipment.map((g) => (
            <button
              className="flex w-full items-center gap-3"
              key={g.id}
              onClick={() => focus(g.id)}
            >
              {tag(g.id)}
              <progress
                className="min-w-0 flex-1"
                max={equipment[0].kWh || 1}
                value={g.kWh}
              />
              {value(g.kWh, "kWh")} · {value(g.eur, "€")}
            </button>
          ))}
        </article>
      )}
    </div>
  );
}
