import { processAssets } from "../../app/navigation";
import { ProcessFilter } from "./ProcessFilter";
import { simulateEnergy } from "../../engineering/simulation";
import {
  Parameter,
  Pair,
  Legend,
} from "../../components/visual/SimulationTools";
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
function consumption(kWh: number | null, annual = false) {
  const scale = kWh !== null && kWh >= 1000;
  return value(
    scale ? kWh / 1000 : kWh,
    (scale ? "MWh" : "kWh") + (annual ? "/year" : ""),
  );
}
export function Energy() {
  const { data: d, settings: s } = useStore();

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
  const target = byId.get(id || equipment[0]?.id) ?? assets[0];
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
    <div className="desk energy">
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
          Est. consumption<b>{consumption(rows.length ? t.kWh : null)}</b>
        </div>
        <div>
          Operating cost<b>{value(rows.length ? t.eur : null, "€")}</b>
        </div>
        <div>
          Largest load<b>{t.kWh ? tag(equipment[0].id) : "—"}</b>
        </div>
        <div>
          Energy savings
          <br />
          Saved plan estimate<b>{consumption(p.kWh, true)}</b>
        </div>
        <div>
          Net savings
          <br />
          Saved plan estimate<b>{value(p.net, "€/year")}</b>
        </div>
      </div>
      <small title="Input × load × hours. Savings use the highest positive net proposal per asset with reduced energy.">
        {rows.length}/{assets.length * period.length} monthly logs
      </small>
      {target && <EnergyTrial key={target.id} id={target.id} />}
      <div className="charts">
        {equipment.length > 0 && (
          <article>
            <h2>
              Electricity distribution · {id ? "Equipment" : "Top four loads"}
            </h2>
            <div className="power-map technical-stage">
              <div>
                <small>Estimated input</small>
                <strong>{consumption(t.kWh)}</strong>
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
                      onClick={() => focus(id ? "" : machine.id)}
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
              {id
                ? "Select to show all loads."
                : "Select a load to inspect its monthly use."}
            </small>
          </article>
        )}
        {chart("Monthly consumption · kWh", "kWh")}
      </div>
      {!id && (
        <article>
          <details>
            <summary>Compare all loads · {equipment.length} assets</summary>
            {equipment.map((g) => (
              <button
                className="energy-load"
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
          </details>
        </article>
      )}
    </div>
  );
}

function EnergyTrial({ id }: { id: string }) {
  const { data, settings } = useStore();
  const log = data.energy.filter(
    (e) => e.assetId === id && months.includes(e.month),
  );
  const machine = data.assets.find((a) => a.id === id)!;
  const annual = totals(log.map((e) => estimate(e, machine, settings)));
  const [input, set] = useState({
    power: annual.hours
      ? Number((annual.kWh / annual.hours).toFixed(3))
      : machine.ratedKW,
    hours: annual.hours,
    price: settings.tariff,
    cut: 10,
  });
  const r = simulateEnergy(input);
  return (
    <article>
      <h2>
        Power reduction · {tag(id)} <small>Hypothetical annual duty</small>
      </h2>
      <div className="energy-trial">
        <div>
          <Parameter
            label="Electrical power"
            unit="kW"
            n={input.power}
            max={1e7}
            set={(power) => set({ ...input, power })}
            hint="Constant electrical draw during operation. Starts at mean logged power or rated input if unavailable."
          />
          <Parameter
            label="Operating hours"
            unit="h/year"
            n={input.hours}
            max={8760}
            set={(hours) => set({ ...input, hours })}
            hint="Same running hours and useful output in both cases. Initial hours sum the available 2025 logs."
          />
          <Parameter
            label="Electricity price"
            unit="€/kWh"
            n={input.price}
            max={1000}
            set={(price) => set({ ...input, price })}
          />
          <Parameter
            label="Power reduction"
            unit="%"
            slider
            n={input.cut}
            max={100}
            set={(cut) => set({ ...input, cut })}
          />
        </div>
        <div>
          {r ? (
            <>
              <Legend />
              <Pair
                label="Consumption"
                unit="kWh"
                base={r.base}
                next={r.next}
              />
              <div className="impact" aria-live="polite">
                <div>
                  Energy saved<b>{consumption(r.saved, true)}</b>
                </div>
                <div>
                  Cost saved<b>{value(r.annual, "€/year")}</b>
                </div>
              </div>
            </>
          ) : (
            <p role="alert">Check input ranges.</p>
          )}
          <small>
            Constant power · unchanged hours and output · {log.length}/12 months
            logged in 2025.
          </small>
        </div>
      </div>
    </article>
  );
}
