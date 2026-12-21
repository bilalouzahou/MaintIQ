import { Compare, Focus } from "../../components/visual/Instruments";
import { RecordLink } from "../studio/Bridge";
import { useState } from "react";
import { asOf } from "../../app/config";
import {
  categories,
  hierarchy,
  type Hazard,
  type ControlMeasure,
  type RiskAssessment,
} from "../../models";
import { classify, levels, risk } from "../../engineering";
import { score } from "../../engineering/safety";
import { commit, useStore } from "../../store";
import { Linked } from "./Actions";
import { Field, Grid, Editor, replace, uid, tag } from "./Shared";
const scale = [1, 2, 3, 4, 5];
function Matrix({ r }: { r?: RiskAssessment }) {
  const limits = useStore((s) => s.settings.risk);
  const [target, select] = useState<"Initial" | "Residual">("Initial");
  const [reassessed, mark] = useState(!!r);
  const [pairs, set] = useState({
    Initial: { likelihood: r?.likelihood ?? 1, severity: r?.severity ?? 1 },
    Residual: r?.residual ?? { likelihood: 1, severity: 1 },
  });
  function update(key: keyof typeof pairs, pair: typeof pairs.Initial) {
    if (key === "Residual") mark(true);
    set({ ...pairs, ...(!reassessed ? { Residual: pair } : {}), [key]: pair });
  }
  return (
    <section className="col-span-full grid gap-3">
      <h3>Risk = likelihood × severity</h3>
      <p>
        Likelihood 1–5 · Rare, unlikely, possible, likely, almost certain.
        Severity 1–5 · Minor, first aid, medical treatment, permanent injury,
        fatality.
      </p>
      {(["Initial", "Residual"] as const).map((p) => (
        <div key={p} className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="col-span-full border rounded p-1"
            aria-pressed={target === p}
            onClick={() => select(p)}
          >
            {target === p ? "Selecting · " : ""}
            {p} · {score(pairs[p])} {classify(score(pairs[p]), limits)}
          </button>
          {(["likelihood", "severity"] as const).map((k) => (
            <label key={k}>
              {p} {k}
              <select
                name={p + k}
                value={pairs[p][k]}
                onChange={(e) => {
                  select(p);
                  update(p, { ...pairs[p], [k]: +e.target.value });
                }}
              >
                {scale.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ))}
      <p>Severity ↑ · Likelihood → · I initial · R residual</p>
      <div className="risk-grid">
        {[...scale].reverse().map((severity) => (
          <div className="contents" key={severity}>
            <span>{severity}</span>
            {scale.map((likelihood) => {
              const n = risk(likelihood, severity)!,
                level = classify(n, limits);
              const marker = (p: typeof pairs.Initial) =>
                p.severity === severity && p.likelihood === likelihood;
              return (
                <button
                  type="button"
                  key={likelihood}
                  title={level}
                  aria-label={
                    target +
                    " likelihood " +
                    likelihood +
                    " severity " +
                    severity +
                    " " +
                    level
                  }
                  data-band={level}
                  onClick={() => update(target, { likelihood, severity })}
                >
                  {n} {marker(pairs.Initial) && "I"}
                  {marker(pairs.Residual) && "R"}
                </button>
              );
            })}
          </div>
        ))}
        <span />
        {scale.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {levels.map((l, i) => (
          <span className="p-1" key={l} data-band={l}>
            {l} {[1, ...limits][i]}–{[...limits, 26][i] - 1}
          </span>
        ))}
      </div>
      <p>
        Demonstration ranking only. A score change does not measure accident
        probability or certify compliance or acceptability.
      </p>
      <Field
        name="justification"
        label="Justify residual likelihood and severity"
        initial={r?.justification}
      />
    </section>
  );
}
function Controls({ controls }: { controls: ControlMeasure[] }) {
  const [rows, set] = useState(
    controls.length
      ? controls.map((c) => ({ id: c.id, level: c.level }))
      : [{ id: uid("CM"), level: hierarchy[2] as ControlMeasure["level"] }],
  );
  return (
    <section className="col-span-full">
      <h3>Hierarchy of controls</h3>
      <p>
        Select a level to add a measure. Start with elimination. Reassess scores
        separately.
      </p>
      {hierarchy.map((level, i) => (
        <button
          type="button"
          className="block mx-auto my-1 p-1 rounded bg-[var(--water)]"
          style={{ width: 100 - i * 7 + "%" }}
          key={level}
          onClick={() => set([...rows, { id: uid("CM"), level }])}
        >
          + {level}
        </button>
      ))}
      <input
        type="hidden"
        name="controls"
        value={JSON.stringify(rows.map((r) => r.id))}
      />
      {rows.map(({ id, level }, i) => {
        const c = controls.find((c) => c.id === id);
        return (
          <fieldset key={id} className="fields border rounded p-2">
            <legend>Measure {i + 1}</legend>
            <Field
              name={id + "control"}
              label="Description"
              initial={c?.control}
            />
            <Field
              name={id + "level"}
              label="Hierarchy level"
              items={hierarchy}
              initial={level}
            />
            <Field
              name={id + "stage"}
              label="Stage"
              items={["Existing", "Additional"]}
              initial={c?.stage ?? (i ? "Additional" : "Existing")}
            />
            <Field
              name={id + "status"}
              label="Implementation"
              items={["Proposed", "Implemented", "Verified"]}
              initial={c?.status ?? (i ? "Proposed" : "Implemented")}
            />
            <Field
              name={id + "owner"}
              label="Responsible person"
              initial={c?.owner}
            />
            <Field
              name={id + "due"}
              type="date"
              label="Target date"
              initial={c?.due}
            />
            <Field
              name={id + "evidence"}
              optional
              label="Completion evidence"
              initial={c?.evidence}
            />
            <Field
              name={id + "verification"}
              optional
              label="Effectiveness verification"
              initial={c?.verification}
            />
            <button
              type="button"
              onClick={() => set(rows.filter((r) => r.id !== id))}
            >
              Remove measure
            </button>
          </fieldset>
        );
      })}
    </section>
  );
}
export function HazardEditor({ h, asset }: { h?: Hazard; asset?: string }) {
  const d = useStore((s) => s.data),
    r = d.risks.find((r) => r.hazardId === h?.id);
  const [equipment, select] = useState(h?.assetId ?? asset ?? "");
  const a = d.assets.find((a) => a.id === equipment);
  return (
    <Editor
      label={h ? "Assess / edit" : "New hazard"}
      title={h?.id ?? "Hazard assessment"}
      onOpen={() => select(h?.assetId ?? asset ?? "")}
      save={(get) => {
        const id = h?.id ?? uid("HZ"),
          assetId = get("assetId"),
          link = { hazardId: id, assetId };
        const hazard = {
          id,
          assetId,
          facilityId: get("facility"),
          location: get("location"),
          date: get("date"),
          review: get("review"),
          category: get("category") as Hazard["category"],
          description: get("description"),
          scenario: get("scenario"),
          personnel: get("personnel"),
          consequences: get("consequences"),
          owner: get("owner"),
          status: get("status") as Hazard["status"],
        };
        const pair = (p: string) => ({
          likelihood: +get(p + "likelihood"),
          severity: +get(p + "severity"),
        });
        const controls = (JSON.parse(get("controls")) as string[]).map(
          (key): ControlMeasure => ({
            ...link,
            id: key,
            control: get(key + "control"),
            level: get(key + "level") as ControlMeasure["level"],
            stage: get(key + "stage") as ControlMeasure["stage"],
            status: get(key + "status") as ControlMeasure["status"],
            owner: get(key + "owner"),
            due: get(key + "due"),
            evidence: get(key + "evidence"),
            verification: get(key + "verification"),
          }),
        );
        commit({
          ...d,
          hazards: replace(d.hazards, hazard),
          controls: [
            ...d.controls.filter((c) => c.hazardId !== id),
            ...controls,
          ],
          risks: replace(d.risks, {
            ...link,
            id: r?.id ?? uid("RA"),
            ...pair("Initial"),
            residual: pair("Residual"),
            justification: get("justification"),
          }),
        });
      }}
    >
      <Field
        name="assetId"
        label="Equipment"
        items={d.assets.map((a) => a.id)}
        optional
        initial={equipment}
        change={select}
      />
      <Field
        key={"f" + equipment}
        name="facility"
        label="Facility"
        items={d.facilities}
        initial={h?.assetId === equipment ? h.facilityId : a?.facilityId}
      />
      <Field
        key={"l" + equipment}
        name="location"
        label="Location"
        initial={h?.assetId === equipment ? h.location : a?.location}
      />
      <Field
        name="category"
        label="Category"
        items={categories}
        initial={h?.category}
      />
      <Field
        name="description"
        label="Hazard description"
        initial={h?.description}
      />
      <Field name="scenario" label="Exposure scenario" initial={h?.scenario} />
      <Field
        name="personnel"
        label="Exposed personnel"
        initial={h?.personnel}
      />
      <Field
        name="consequences"
        label="Potential consequences"
        initial={h?.consequences}
      />
      <Field name="owner" label="Responsible person" initial={h?.owner} />
      <Field
        name="date"
        label="Assessment date"
        type="date"
        max={asOf}
        initial={h?.date ?? asOf}
      />
      <Field
        name="review"
        label="Review date"
        type="date"
        initial={h?.review}
      />
      <Field
        name="status"
        label="Assessment status"
        items={["Under review", "Proposed", "Verified"]}
        initial={h?.status}
      />
      <Matrix r={r} />
      <Controls controls={d.controls.filter((c) => c.hazardId === h?.id)} />
    </Editor>
  );
}
export function Hazards({ rows }: { rows: Hazard[] }) {
  const { data: d, settings } = useStore();
  return (
    <Grid
      headers={[
        "ID",
        "Equipment",
        "Category",
        "Hazard",
        "Initial",
        "Residual",
        "Status",
        "Review",
        "Assessment",
        "Actions",
      ]}
      rows={rows.map((h) => {
        const r = d.risks.find((r) => r.hazardId === h.id)!;
        return [
          <RecordLink row={h} table="hazards" />,
          tag(h.assetId || h.location),
          h.category,
          h.description,
          ...[r, r.residual].map((p) => {
            const level = classify(score(p), settings.risk);
            return (
              <span data-state={level}>
                {score(p)} · {level}
              </span>
            );
          }),
          h.status,
          h.review,
          <HazardEditor h={h} />,
          <Linked
            link={{ source: "hazards", sourceId: h.id, assetId: h.assetId }}
            description={"Review " + h.description}
          />,
        ];
      })}
    />
  );
}

export function RiskMap({
  rows,
  register = false,
}: {
  rows: Hazard[];
  register?: boolean;
}) {
  const { data: d, settings } = useStore();
  const [cell, set] = useState("");
  const [key, choose] = useState("");
  const [revised, toggle] = useState(false);
  const records = rows.flatMap((h) => {
    const r = d.risks.find((r) => r.hazardId === h.id);
    if (!r) return [];
    const point = revised ? r.residual : r;
    return [{ h, r, cell: point.likelihood + "-" + point.severity }];
  });
  const subset = records.filter((r) => !cell || cell === r.cell);
  const selected = subset.find((r) => r.h.id === key) ?? subset[0];
  const asset = d.assets.find((a) => a.id === selected?.h.assetId);
  if (!rows.length) return null;
  return (
    <div className="pair risk-map">
      {!register && (
        <div>
          <h2>Risk map · hazard counts</h2>
          <div className="toolbar">
            {["Initial", "Residual"].map((label, i) => (
              <button
                className="badge"
                key={label}
                aria-pressed={revised === !!i}
                onClick={() => {
                  toggle(!!i);
                  set("");
                }}
              >
                {label}
              </button>
            ))}
            <button onClick={() => set("")}>All hazards</button>
          </div>
          <small>Severity ↑ · Likelihood →</small>
          <div className="risk-grid">
            {[...scale].reverse().map((y) => (
              <div className="contents" key={y}>
                <span>{y}</span>
                {scale.map((x) => {
                  const id = x + "-" + y,
                    band = classify(risk(x, y)!, settings.risk),
                    count = records.filter((r) => r.cell === id).length;
                  return (
                    <button
                      key={id}
                      data-band={band}
                      disabled={!count}
                      aria-pressed={cell === id}
                      title={band + " · likelihood " + x + " · severity " + y}
                      onClick={() => set(cell === id ? "" : id)}
                    >
                      {count || "·"}
                    </button>
                  );
                })}
              </div>
            ))}
            <span />
            {scale.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
          <small>Residual includes unverified projections.</small>
        </div>
      )}
      <div>
        {selected && (
          <>
            <select
              aria-label="Inspect hazard"
              value={selected.h.id}
              onChange={(e) => choose(e.target.value)}
            >
              {subset.map(({ h }) => (
                <option key={h.id} value={h.id}>
                  {h.id} · {h.category} · {h.assetId}
                </option>
              ))}
            </select>
            {asset && <Focus asset={asset} />}
            <p>{selected.h.description}</p>
            <Compare
              label="Initial → residual risk · projection until verified"
              before={score(selected.r)}
              after={score(selected.r.residual)}
            />
          </>
        )}
      </div>
      {register && (
        <div className="hierarchy">
          <h2>Hierarchy of controls</h2>
          {hierarchy.map((level, i) => {
            const controls = d.controls.filter(
              (c) => c.hazardId === selected?.h.id && c.level === level,
            );
            return (
              <details key={level} style={{ width: 100 - i * 6 + "%" }}>
                <summary>
                  {level} · {controls.length}
                </summary>
                {controls.map((c) => (
                  <p key={c.id}>
                    {c.control} · {c.status}
                  </p>
                ))}
                {!controls.length && "None recorded"}
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}
