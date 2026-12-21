import { Compare, Focus } from "../../components/visual/Instruments";
import { RecordLink } from "../studio/Bridge";
import { useState } from "react";
import { useStore, commit } from "../../store";
import { classify } from "../../engineering";
import { priority, recommendation, verified } from "../../engineering/safety";
import type { FMEARecord, Asset } from "../../models";
import { ActionFields, readAction, Equipment } from "./Actions";
import { Editor, Field, Grid, Filter, replace, tag, uid } from "./Shared";
const labels = {
  function: "Equipment function",
  mode: "Failure mode",
  cause: "Cause",
  local: "Local effect",
  system: "System effect",
  prevention: "Preventive controls",
  detectionControl: "Detection controls",
  justification: "Assessment justification",
};
const keys = Object.keys(labels) as (keyof typeof labels)[];
function Ratings({
  initial,
  prefix,
}: {
  initial?: FMEARecord["revised"];
  prefix: string;
}) {
  const [r, set] = useState(
    initial ?? { severity: 0, occurrence: 0, detection: 0 },
  );
  const limits = useStore((s) => s.settings.fmea);
  return (
    <fieldset className="col-span-full">
      <legend>
        {prefix} RPN ·{" "}
        {priority(r)
          ? priority(r) + " · " + classify(priority(r), limits)
          : "Select all ratings"}
      </legend>
      <div className="grid grid-cols-3 gap-2">
        {(["severity", "occurrence", "detection"] as const).map((k) => (
          <Field
            key={k}
            name={prefix + k}
            label={k[0].toUpperCase() + k.slice(1)}
            items={["", ...Array.from({ length: 10 }, (_, i) => String(i + 1))]}
            initial={r[k] || ""}
            change={(v) => set({ ...r, [k]: Number(v) })}
          />
        ))}
      </div>
    </fieldset>
  );
}
function AnalysisEditor({ assets, f }: { assets: Asset[]; f?: FMEARecord }) {
  const d = useStore((s) => s.data),
    a = f && recommendation(d, f);
  return (
    <Editor
      label={f ? "Edit" : "New analysis"}
      title={f?.id ?? "New FMEA / AMDEC"}
      save={(get) => {
        const id = f?.id ?? uid("FM"),
          assetId = get("assetId");
        const ratings = (p: string) => ({
          severity: +get(p + "severity"),
          occurrence: +get(p + "occurrence"),
          detection: +get(p + "detection"),
        });
        const record = {
          id,
          assetId,
          ...(Object.fromEntries(keys.map((k) => [k, get(k)])) as Record<
            keyof typeof labels,
            string
          >),
          ...ratings("Initial"),
          revised: ratings("Revised"),
        };
        commit({
          ...d,
          fmea: replace(d.fmea, record),
          actions: replace(
            d.actions,
            readAction(get, { assetId, source: "fmea", sourceId: id }, a),
          ),
        });
      }}
    >
      <Equipment assets={assets} id={f?.assetId} />
      {keys.map((k) => (
        <Field key={k} label={labels[k]} name={k} initial={f?.[k]} />
      ))}
      <p className="col-span-full">
        1–10 from negligible to catastrophic, rare to frequent, and almost
        certain detection to undetectable.
      </p>
      <Ratings prefix="Initial" initial={f} />
      <Ratings prefix="Revised" initial={f?.revised} />
      <ActionFields a={a} />
    </Editor>
  );
}
export function Fmea({ assets }: { assets: Asset[] }) {
  const { data: d, settings } = useStore();
  const [search, find] = useState(""),
    [filter, set] = useState("");
  const rows = d.fmea
    .filter((f) => assets.some((a) => a.id === f.assetId))
    .map((f) => {
      const a = recommendation(d, f),
        initial = priority(f),
        residual = priority(f.revised),
        high = Math.max(f.severity, f.revised.severity) >= 9;
      return {
        f,
        a,
        high,
        initial,
        residual,
        level: classify(verified(a) ? residual : initial, settings.fmea),
      };
    })
    .filter(
      (r) =>
        JSON.stringify([r.f, r.a])
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (!filter ||
          filter === r.level ||
          (filter === "High severity" && r.high)),
    )
    .sort((a, b) => Number(b.high) - Number(a.high) || b.initial - a.initial);
  const [selected, pick] = useState("");
  const item = rows.find((r) => r.f.id === selected) ?? rows[0];
  const machine = assets.find((a) => a.id === item?.f.assetId);
  return (
    <article>
      <h2>FMEA / AMDEC</h2>
      <p>
        RPN = severity × occurrence × detection. Review severity 9–10 first,
        regardless of RPN. Priority alone cannot establish acceptability.
        Revised ratings remain projections until verified.
      </p>
      <div className="toolbar">
        <input
          placeholder="Search analyses"
          value={search}
          onChange={(e) => find(e.target.value)}
        />
        <Filter
          label="priorities"
          items={["High severity", "Critical", "High", "Moderate", "Low"]}
          selected={filter}
          set={set}
        />
        <AnalysisEditor assets={assets} />
      </div>
      {item && machine && (
        <div className="pair">
          <Focus asset={machine} />
          <div>
            <select
              aria-label="Compare failure modes"
              value={item.f.id}
              onChange={(e) => pick(e.target.value)}
            >
              {rows.map(({ f }) => (
                <option key={f.id} value={f.id}>
                  {f.assetId} · {f.mode}
                </option>
              ))}
            </select>
            <Compare
              before={item.initial}
              after={item.residual}
              label="Initial → residual RPN"
            />
            <p>{item.a.action}</p>
          </div>
        </div>
      )}
      <Grid
        headers={[
          "ID",
          "Equipment",
          "Failure mode",
          "Initial RPN",
          "Residual RPN",
          "Current priority",
          "Action",
          "Owner / due",
          "Status",
          "Review",
          "Remove",
        ]}
        rows={rows.map(({ f, a, high, initial, residual, level }) => [
          <RecordLink row={f} table="fmea" />,
          tag(f.assetId),
          <>
            {f.mode}
            {high && (
              <div data-state="Critical">
                High severity · {f.severity} → {f.revised.severity}
              </div>
            )}
          </>,
          ...[initial, residual].map((n) => (
            <>
              {n} · {classify(n, settings.fmea)}
              <progress max={1000} value={n} />
            </>
          )),
          <span data-state={level}>{level}</span>,
          a.action,
          a.owner + " · " + a.due,
          a.status + (verified(a) ? "" : " · Projected"),
          <AnalysisEditor assets={assets} f={f} />,
          <Editor
            title={"Delete " + f.id + "?"}
            label="Delete"
            action="Delete"
            save={() =>
              commit({
                ...d,
                fmea: d.fmea.filter((x) => x !== f),
                actions: d.actions.filter((x) => x !== a),
              })
            }
          >
            <p>
              Remove {f.mode} and its linked action {a.id}, including any
              evidence.
            </p>
          </Editor>,
        ])}
      />
    </article>
  );
}
