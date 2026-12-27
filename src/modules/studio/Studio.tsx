import { processAssets } from "../../app/navigation";
import { ScenarioForm } from "../workstation/Scenarios";
import { Focus, Links } from "../../components/visual/Instruments";
import { useSearchParams } from "react-router-dom";
import { useStore } from "../../store";
import { investigate } from "../../engineering/studio";
import { studies, conclusion } from "../../engineering/decision";
import { Filter } from "../workstation/Shared";
import { Comparison } from "./Comparison";
import { Reports } from "./Reports";
import { FileEditor, Options, Matrix } from "./Workflow";
const modes = [
  { id: "case", name: "Cooling pump case study" },
  { id: "reliability", name: "Reliability comparison" },
  { id: "maintenance", name: "Maintenance strategies" },
  { id: "energy", name: "Energy savings" },
  { id: "reports", name: "Reports and exports" },
];
export function Studio() {
  const [params, set] = useSearchParams();
  const { data: d, settings } = useStore();
  const rows = processAssets(d.assets);
  const mode =
    modes.find((m) => m.id === params.get("mode"))?.id ??
    (params.get("tab") === "5" ? "reports" : "case");
  const cases = mode === "case";
  const id = cases ? "PMP-001" : params.get("asset");
  const a = rows.find((a) => a.id === id) ?? (cases ? undefined : rows[0]);
  const files = d.investigations.filter((i) => i.assetId === a?.id);
  const file = files.find((f) => f.id === params.get("file")) ?? files[0];
  const study = studies.find((t) => t.id === id);
  const x = a
    ? investigate(
        d,
        settings,
        a,
        mode === "maintenance" ? Number(file?.period ?? 12) : 12,
      )
    : null;
  const plans = d.scenarios.filter((p) => p.assetId === a?.id);
  const scenario = plans.find((p) => p.id === params.get("scenario"));
  const asset = a?.id ?? "";
  return (
    <div className="desk studio">
      <div className="toolbar">
        <h1>Simulator</h1>
        <Filter
          label="Simulation"
          items={modes}
          selected={mode}
          all={false}
          set={(mode) => set({ mode, asset })}
        />
        {!cases && (
          <Filter
            label="Equipment"
            items={rows.map((a) => ({ id: a.id, name: a.id + " · " + a.name }))}
            selected={asset}
            all={false}
            set={(asset) => set({ mode, asset })}
          />
        )}
        {(mode === "maintenance" || mode === "reports") && files.length > 1 && (
          <Filter
            label="Investigation"
            items={files.map((f) => ({ id: f.id, name: f.title }))}
            selected={file.id}
            all={false}
            set={(file) => set({ mode, asset, file })}
          />
        )}
        {mode === "energy" && (
          <Filter
            label="Scenario"
            items={[
              { id: "", name: "New scenario" },
              ...plans.map((p) => ({
                id: p.id,
                name: p.plan?.description ?? p.id,
              })),
            ]}
            selected={scenario?.id ?? ""}
            all={false}
            set={(scenario) => set({ mode, asset, scenario })}
          />
        )}
      </div>
      {!x ? (
        <p>Equipment unavailable.</p>
      ) : mode === "reports" ? (
        <Reports key={asset + file?.id} asset={asset} file={file} />
      ) : (
        <div key={asset + mode + file?.id}>
          {!!x.safety.length && (
            <article>
              <h2 data-state="Critical">Separate safety review required</h2>
              {x.safety.map((f) => (
                <p key={f.id}>
                  {f.level} · {f.title} · {f.refs.join(", ")} · {f.suggestion}
                </p>
              ))}
            </article>
          )}
          {cases && study && (
            <article>
              <h2>{study.title}</h2>
              <Links
                nodes={[
                  { name: "Problem", detail: study.problem },
                  { name: "Method and assumptions", detail: study.method },
                  { name: "Intervention", detail: study.action },
                ]}
              >
                <Focus asset={x.a} />
              </Links>
              {study.category !== x.a.category && (
                <p role="alert">
                  Asset category changed. Original study assumptions require
                  review.
                </p>
              )}
            </article>
          )}

          {mode === "maintenance" && (
            <>
              <FileEditor x={x} open={(file) => set({ mode, asset, file })} />
              {file ? (
                <>
                  <Options x={x} file={file} />
                  <Matrix x={x} file={file} />
                </>
              ) : (
                <p>Create an investigation to compare interventions.</p>
              )}
            </>
          )}
          {mode === "energy" && (
            <ScenarioForm
              key={scenario?.id ?? "new"}
              a={x.a}
              row={scenario}
              done={(scenario) => set({ mode, asset, scenario })}
            />
          )}
          {(cases || mode === "reliability") && <Comparison x={x} />}
          {cases && study && (
            <article>
              <h2>Engineering decision</h2>
              <p>{study.impact}</p>
              <p>
                {study.category === x.a.category
                  ? conclusion(x)
                  : "Reassess equipment assumptions."}
              </p>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
