import { Compare } from "../../components/visual/Instruments";
import { RecordLink } from "../studio/Bridge";
import { useState } from "react";
import { EfficiencyScenario, type Asset } from "../../models";
import { compare, resolve, type Case } from "../../engineering/sustainability";
import { useStore, commit } from "../../store";
import { Field, Grid, replace, tag, uid, value } from "./Shared";
import { Button } from "../../components/ui/button";

function Results({ p }: { p: Case }) {
  const r = compare(p);
  return (
    <article>
      <h2>Annual comparison · modelled</h2>
      <Compare before={r.base} after={r.next} unit="kWh" />
      <Grid
        headers={["Basis", "Baseline", "Improved", "Change"]}
        rows={(
          [
            ["kWh", r.base, r.next, r.delta],
            ["EUR electricity", r.baseCost, r.nextCost, r.electric],
            ["kg CO₂e", r.baseKg, r.nextKg, r.avoided],
          ] as const
        ).map(([unit, b, n, d]) => [
          unit,
          ...[b, n].map((x) => (
            <div>
              {value(x)} <progress max={Math.max(b, n) || 1} value={x} />
            </div>
          )),
          <>
            {d < 0 ? "Increase" : d > 0 ? "Reduction" : "Unchanged"}{" "}
            {value(Math.abs(d))}
          </>,
        ])}
      />
      <p>
        Energy {r.delta < 0 ? "increase" : "reduction"}{" "}
        {value(r.percent === null ? null : Math.abs(r.percent), "%")} · Net
        annual {r.net < 0 ? "loss" : "savings"} {value(Math.abs(r.net), "EUR")}{" "}
        · Simple payback{" "}
        {r.years === null ? "unavailable" : value(r.years, "years")}
      </p>
      {r.years !== null && (
        <div className="flex flex-wrap gap-4">
          {r.recovery.map(({ year: y, balance, recovered }) => (
            <label key={y}>
              Year {y} · investment recovered{" "}
              <progress max={1} value={recovered} /> {value(balance, "EUR net")}
            </label>
          ))}
        </div>
      )}
      <p>
        Energy = input × load × hours. Divide the kWh difference by baseline for
        reduction (undefined at zero). Multiply the difference by tariff or grid
        factor for electricity savings or avoided emissions. Net = electricity
        savings + other savings − added cost. Payback = investment / positive
        annual net. Constant annual flows, no discounting.
      </p>
    </article>
  );
}
function read(form: HTMLFormElement, a: Asset, id: string) {
  const f = new FormData(form);
  const plan = Object.fromEntries(
    Array.from(f, ([k, v]) => [
      k,
      (form.elements.namedItem(k) as HTMLInputElement).type === "number"
        ? v === ""
          ? NaN
          : Number(v)
        : v,
    ]),
  );
  return EfficiencyScenario.safeParse({
    id,
    assetId: a.id,
    plan,
    investmentEUR: plan.investmentEUR,
    improvedLoad: plan.improvedLoad,
  });
}
export function ScenarioForm({
  a,
  row,
  done,
}: {
  a: Asset;
  row?: EfficiencyScenario;
  done: (id: string) => void;
}) {
  const { data: d, settings: s } = useStore();
  const initial = resolve(
    d,
    s,
    row ?? { id: "draft", assetId: a.id, investmentEUR: 0, improvedLoad: 0.6 },
  );
  const [p, set] = useState<Case | null>(initial);
  const [error, warn] = useState("");
  const field = (name: keyof Case, label: string, max?: number) => (
    <Field
      name={name}
      type="number"
      label={label}
      initial={Number(initial[name])}
      max={max}
    />
  );
  return (
    <form
      onChange={(e) => {
        const r = read(e.currentTarget, a, initial.id);
        set(r.success ? resolve(d, s, r.data) : null);
        warn("");
      }}
      onSubmit={(e) => {
        e.preventDefault();
        const r = read(e.currentTarget, a, row?.id ?? uid("ES"));
        if (!r.success) {
          warn(
            r.error.issues
              .map((i) => i.path.join(".") + " · " + i.message)
              .join(", "),
          );
          return;
        }
        try {
          commit({ ...d, scenarios: replace(d.scenarios, r.data) });
          done(r.data.id);
        } catch (err) {
          warn(String(err));
        }
      }}
    >
      <article>
        <h2>
          {row ? "Edit" : "New"} scenario · {tag(a.id)} {a.name}
        </h2>
        <p>
          Check equal service and safety constraints before comparing duties.
          Saving freezes inputs, including rates. Status is user-reported. All
          results remain estimates.
        </p>
        <div className="fields">
          <Field
            name="description"
            label="Intervention"
            initial={initial.description}
          />
          <Field
            name="assumptions"
            label="Operating assumptions"
            initial={initial.assumptions}
          />
          <Field
            name="status"
            label="Status"
            items={["Proposed", "Implemented", "Verified"]}
            initial={initial.status}
          />
        </div>
        <h2>Baseline</h2>
        <div className="fields">
          {field("power", "Electrical input (kW)")}
          {field("load", "Load (0–1)", 1)}
          {field("hours", "Annual duty (h)", 8760)}
        </div>
        <h2>Improved</h2>
        <div className="fields">
          {field("nextPower", "Improved input (kW)")}
          {field("improvedLoad", "Improved load (0–1)", 1)}
          {field("nextHours", "Improved duty (h)", 8760)}
        </div>
        <div className="fields">
          {field("tariff", "Tariff (EUR/kWh)", 1000)}
          {field("factor", "Grid (kg CO₂e/kWh)", 1000)}
          {field("investmentEUR", "Investment (EUR)")}
          {field("other", "Other savings (EUR/year)")}
          {field("extra", "Added cost (EUR/year)")}
        </div>
      </article>
      {p ? (
        <Results p={p} />
      ) : (
        <p role="alert">
          Complete all fields with valid values. Input power must be positive.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <Button variant="outline" type="submit">
        Save scenario
      </Button>
    </form>
  );
}
export function Opportunities({
  cases,
  edit,
}: {
  cases: Case[];
  edit: (p: Case) => void;
}) {
  const d = useStore((s) => s.data);
  return (
    <article>
      <h2>Improvement opportunities · annual estimates</h2>
      <p>
        Negative savings indicate increases. Status does not establish measured
        performance.
      </p>
      <Grid
        headers={[
          "Asset",
          "Intervention",
          "Status",
          "Savings (kWh)",
          "Net (EUR)",
          "Avoided (kg CO₂e)",
          "Payback (years)",
          "Actions",
        ]}
        rows={cases.map((p) => {
          const r = compare(p);
          const linked = d.investigations.some(
            (i) =>
              i.evidence.includes("scenarios/" + p.id) ||
              i.proposals.some(
                (o) =>
                  o.scenarioId === p.id || o.evidence === "scenarios/" + p.id,
              ),
          );
          return [
            tag(p.assetId),
            <details>
              <summary>{p.description}</summary>
              <RecordLink row={p} table="scenarios" />
              {p.assumptions} · {p.plan ? "Saved inputs" : "Linked to logs"}
            </details>,
            p.status,
            <>
              <Compare before={r.base} after={r.next} unit="kWh" />
              Savings {value(r.delta)}
            </>,
            value(r.net),
            value(r.avoided),
            value(r.years),
            <>
              <Button variant="outline" onClick={() => edit(p)}>
                Edit
              </Button>{" "}
              <Button
                variant="outline"
                disabled={linked}
                title={linked ? "Unlink from Studio before removal" : undefined}
                onClick={() => {
                  if (confirm("Delete " + p.description + "?"))
                    commit({
                      ...d,
                      scenarios: d.scenarios.filter((x) => x.id !== p.id),
                    });
                }}
              >
                {linked ? "Linked in Studio" : "Delete"}
              </Button>
            </>,
          ];
        })}
      />
    </article>
  );
}
