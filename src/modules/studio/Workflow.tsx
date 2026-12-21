import { Compare } from "../../components/visual/Instruments";
import { Differences } from "./Comparison";
import {
  Forecast,
  forecastFields,
  criteria,
  type Investigation,
  type Intervention,
} from "../../models";
import { useStore, commit } from "../../store";
import { projection, decision, equal } from "../../engineering/decision";
import {
  Field,
  Editor,
  Grid,
  replace,
  uid,
  value,
} from "../workstation/Shared";
import type { Props } from "./Evidence";
type FileProps = Props & { file: Investigation };
function persist(i: Investigation) {
  const d = useStore.getState().data;
  commit({
    ...d,
    investigations: replace(d.investigations, {
      ...i,
      modified: new Date().toISOString(),
    }),
  });
}
const notes = {
  title: "Title",
  problem: "Engineering problem",
  findings: "Documented findings",
  causes: "Potential causes",
  assumptions: "Assumptions",
  limitations: "Limitations",
  justification: "Selection justification",
  conclusion: "Conclusion",
};
export function FileEditor({
  x,
  file,
  open,
}: { file?: Investigation; open: (id: string) => void } & Props) {
  return (
    <Editor
      label={file ? "Edit investigation" : "New investigation"}
      title={"Investigation · " + x.a.id}
      save={(g) => {
        const id = file?.id ?? uid("INV");
        persist({
          id,
          assetId: x.a.id,
          title: g("title"),
          problem: g("problem"),
          findings: g("findings"),
          causes: g("causes"),
          assumptions: g("assumptions"),
          limitations: g("limitations"),
          justification: g("justification"),
          conclusion: g("conclusion"),
          period: g("period") as Investigation["period"],
          status: g("status") as Investigation["status"],
          created: file?.created ?? new Date().toISOString(),
          modified: new Date().toISOString(),
          weights: file?.weights,
          proposals: file?.proposals ?? [],
          selected: g("selected") || undefined,
          evidence: x.records.filter((r) => g(r.id)).map((r) => r.id),
        });
        open(id);
      }}
    >
      <Field
        name="period"
        label="Months ending December 2025"
        items={["12", "6", "3"]}
        initial={file?.period ?? x.period.length}
      />
      <Field
        name="status"
        label="Status"
        items={["Open", "Review", "Closed"]}
        initial={file?.status}
      />
      {Object.entries(notes).map(([k, label]) => (
        <Field
          key={k}
          name={k}
          label={label}
          optional={["justification", "conclusion"].includes(k)}
          initial={file?.[k as keyof typeof notes]}
        />
      ))}
      <Field
        name="selected"
        label="Preferred intervention"
        optional
        items={file?.proposals.map((p) => ({ id: p.id, name: p.action })) ?? []}
        initial={file?.selected}
      />
      <details className="col-span-full">
        <summary>Supporting records · select evidence</summary>
        {x.records.map((r) => (
          <label className="block" key={r.id}>
            <input
              style={{ width: "auto" }}
              type="checkbox"
              name={r.id}
              defaultChecked={file?.evidence.includes(r.id)}
            />{" "}
            {r.name}
          </label>
        ))}
      </details>
    </Editor>
  );
}
export function Notes({ file }: { file: Investigation }) {
  return (
    <article>
      <h2>
        {file.id} · {file.status} · {file.title}
      </h2>
      <p>
        Created {file.created} · Updated {file.modified} · Author notes reflect
        the last edit. Live data may differ.
      </p>
      <Grid
        headers={["Investigation", "Record"]}
        rows={[
          ...Object.entries(notes)
            .slice(1)
            .map(([k, v]) => [v, file[k as keyof typeof notes] || "—"]),
          ["Evidence", file.evidence.join(", ") || "None selected"],
          [
            "Preferred",
            file.proposals.find((p) => p.id === file.selected)?.action ??
              "Undecided",
          ],
        ]}
      />
    </article>
  );
}
const effects = {
  problem: "Problem",
  action: "Proposed action",
  domains: "Affected domains",
  assumptions: "Technical assumptions",
  maintenance: "Maintenance",
  reliability: "Reliability",
  safety: "Safety",
  energy: "Energy",
  environment: "Environment",
  verification: "Verification evidence (blank if unverified)",
};
function ProposalEditor({ x, file, p }: FileProps & { p?: Intervention }) {
  return (
    <Editor
      title={"Intervention · " + file.id}
      label={p ? "Edit option" : "Add intervention"}
      save={(g) => {
        const fields = Object.keys(forecastFields);
        const inputs = fields.filter((k) => g(k) !== "");
        let forecast: Forecast | undefined;
        if (inputs.length) {
          if (inputs.length !== fields.length || !x.report.hours)
            throw Error(
              "Enter all estimate fields with positive recorded exposure or clear all fields",
            );
          forecast = Forecast.parse({
            period: x.period.length,
            hours: x.report.hours,
            ...Object.fromEntries(fields.map((k) => [k, Number(g(k))])),
          });
          if (!projection(x, forecast).length)
            throw Error("Estimated downtime exceeds available calendar hours");
        }
        const row: Intervention = {
          id: p?.id ?? uid("INT"),
          problem: g("problem"),
          action: g("action"),
          domains: g("domains"),
          assumptions: g("assumptions"),
          maintenance: g("maintenance"),
          reliability: g("reliability"),
          safety: g("safety"),
          energy: g("energy"),
          environment: g("environment"),
          verification: g("verification"),
          status: g("status") as Intervention["status"],
          cost: g("scenarioId") || !g("cost") ? null : Number(g("cost")),
          evidence: g("evidence"),
          actionId: g("actionId") || undefined,
          scenarioId: g("scenarioId") || undefined,
          forecast,
          ratings: criteria.map((k) => (g(k) ? Number(g(k)) : null)),
        };
        persist({ ...file, proposals: replace(file.proposals, row) });
      }}
    >
      {Object.entries(effects).map(([k, label]) => (
        <Field
          key={k}
          name={k}
          label={label}
          initial={
            p?.[k as keyof typeof effects] ??
            (k === "problem" ? file.problem : "")
          }
          optional={k === "verification"}
        />
      ))}
      <Field
        label="Supporting evidence"
        name="evidence"
        items={x.records}
        initial={p?.evidence}
      />
      <Field
        label="Status"
        name="status"
        items={["Proposed", "Implemented"]}
        initial={p?.status}
      />
      <Field
        label="Corrective action"
        name="actionId"
        optional
        items={x.actions.map((c) => ({
          id: c.id,
          name: c.id + " · " + c.action,
        }))}
        initial={p?.actionId}
      />
      <Field
        label="Energy scenario (supplies cost)"
        name="scenarioId"
        optional
        items={x.plans.map(({ p }) => ({
          id: p.id,
          name: p.id + " · " + p.description,
        }))}
        initial={p?.scenarioId}
      />
      <Field
        label="Standalone cost (EUR)"
        name="cost"
        type="number"
        optional
        initial={p?.cost}
      />
      <p className="col-span-full">
        Optional synthetic estimate · supply all six inputs for{" "}
        {x.period.length} months at {value(x.report.hours, "h")} exposure.
        Saving binds estimates to the current exposure. Assume equivalent duty
        and sampling.
      </p>
      {Object.entries(forecastFields).map(([k, label]) => (
        <Field
          key={k}
          name={k}
          label={label}
          optional
          type="number"
          initial={p?.forecast?.[k as keyof Forecast]}
        />
      ))}
      <p>
        Judgment ratings · 0 negligible, 1 low, 2 moderate, 3 high, 4 very high.
        Leave unknowns blank. Explain ratings under assumptions.
      </p>
      {criteria.map((k, i) => (
        <Field
          key={k}
          label={k}
          name={k}
          items={["0", "1", "2", "3", "4"]}
          optional
          initial={p?.ratings[i]}
        />
      ))}
    </Editor>
  );
}
export function Options({ x, file }: FileProps) {
  return (
    <article>
      <h2>Interventions · {file.title}</h2>
      {x.records.length ? (
        <ProposalEditor x={x} file={file} />
      ) : (
        <p>Add supporting records first.</p>
      )}
      {file.proposals.map((p) => {
        const plan = x.plans.find(({ p: row }) => row.id === p.scenarioId);
        return (
          <section key={p.id} className="py-3">
            <div className="toolbar">
              <strong>
                {p.id} · {p.action}
              </strong>
              <ProposalEditor x={x} file={file} p={p} />
            </div>
            <p>
              {p.status} ·{" "}
              {p.verification ? "Verification recorded" : "Unverified"} ·
              Evidence {p.evidence} · Action {p.actionId ?? "—"} · Scenario{" "}
              {p.scenarioId ?? "—"} · Investment{" "}
              {value(plan?.p.investmentEUR ?? p.cost, "EUR")} · Net{" "}
              {value(plan?.result?.net ?? null, "EUR/year")} · Payback{" "}
              {value(plan?.result?.years ?? null, "years")}
            </p>
            {plan?.result && (
              <Compare
                before={plan.result.base}
                after={plan.result.next}
                unit="kWh/year"
              />
            )}
            {p.forecast && (
              <>
                <h3>Recorded baseline → synthetic estimate</h3>
                <p>
                  {p.forecast.period} months · {value(p.forecast.hours, "h")}{" "}
                  exposure · {p.forecast.repairs} corrective repairs ·{" "}
                  {value(p.forecast.active, "h")} active repair. Estimates
                  remain hypothetical regardless of implementation status.
                </p>
                {projection(x, p.forecast).length ? (
                  <Differences rows={projection(x, p.forecast)} />
                ) : (
                  <p>
                    Period, exposure or capacity changed. Review estimates
                    before comparing.
                  </p>
                )}
              </>
            )}
            <Grid
              headers={["Qualitative expectations", "Author assessment"]}
              rows={Object.entries(effects).map(([k, v]) => [
                v,
                p[k as keyof typeof effects] || "—",
              ])}
            />
          </section>
        );
      })}
    </article>
  );
}
export function Matrix({ x, file }: FileProps) {
  const weights = file.weights ?? equal;
  const hold = !!x.safety.length;
  return (
    <article>
      <h2>Decision matrix · {file.title}</h2>
      <p>
        Educational judgments from 0 (negligible) to 4 (very high). Rate
        urgency, expected reliability gain, energy savings, net benefit and ease
        of execution independently. Each contribution = rating / 4 × normalized
        weight × 100. Equal weights provide the sensitivity reference.
      </p>
      <p>
        Missing ratings suppress totals. Serious safety findings suspend scoring
        across this asset. Scores cannot approve work or determine acceptable
        risk.
      </p>
      <Editor
        label="Adjust weights"
        title="Relative weights · 0 to 100"
        save={(g) => {
          const w = criteria.map((k) => Number(g(k)));
          if (!w.some(Boolean))
            throw Error("Give at least one criterion positive weight");
          persist({ ...file, weights: w });
        }}
      >
        {criteria.map((k, i) => (
          <Field
            key={k}
            name={k}
            label={k}
            type="number"
            max={100}
            initial={weights[i]}
          />
        ))}
      </Editor>
      <Grid
        headers={[
          "Criterion",
          "Weight",
          "Normalized",
          ...file.proposals.map((p) => p.action + " · rating / points"),
        ]}
        rows={criteria.map((k, i) => [
          k,
          weights[i],
          value(
            decision(
              criteria.map(() => null),
              weights,
              hold,
            ).normalized[i] * 100,
            "%",
          ),
          ...file.proposals.map((p) => (
            <>
              {p.ratings[i] ?? "—"} /{" "}
              {value(decision(p.ratings, weights, hold).parts[i])}
            </>
          )),
        ])}
      />
      <section className="stages">
        {file.proposals.map((p) => {
          const score = decision(p.ratings, weights, hold).score;
          return (
            <label key={p.id}>
              {p.action}
              {score === null ? (
                <small>
                  {hold ? "Safety review required" : "Missing ratings"}
                </small>
              ) : (
                <>
                  <progress max={100} value={score} />
                  {value(score)} / 100
                </>
              )}
            </label>
          );
        })}
      </section>
      <Grid
        headers={["Option", "Equal / 100", "Adjusted / 100", "Review"]}
        rows={file.proposals.map((p) => [
          p.action,
          value(decision(p.ratings, equal, hold).score),
          value(decision(p.ratings, weights, hold).score),
          hold
            ? "Safety review required"
            : p.ratings.includes(null)
              ? "Missing ratings"
              : "Judgment only",
        ])}
      />
    </article>
  );
}
