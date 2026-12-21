import { Focus, Links } from "../../components/visual/Instruments";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useStore } from "../../store";
import { investigate } from "../../engineering/studio";
import { studies, conclusion } from "../../engineering/decision";
import { Filter, Tabs, tag, value } from "../workstation/Shared";
import { Profile, Network, Findings } from "./Evidence";
import { Comparison } from "./Comparison";
import { Reports } from "./Reports";
import { FileEditor, Notes, Options, Matrix } from "./Workflow";
const names = [
  "Asset investigation",
  "Findings",
  "Interventions",
  "Prioritization",
  "Case studies",
  "Reports",
];
export function Studio() {
  const [params, set] = useSearchParams();
  const { data: d, settings } = useStore();
  const [query, search] = useState("");
  const requested = Number(params.get("tab"));
  const tab = names[requested] ? requested : 0;
  const cases = tab === 4;
  const rows = d.assets.filter((a) =>
    (a.id + " " + a.name).toLowerCase().includes(query.toLowerCase()),
  );
  const id = params.get("asset") ?? "PMP-001";
  const a = cases
    ? d.assets.find((a) => a.id === id)
    : (rows.find((a) => a.id === id) ?? rows[0]);
  const files = d.investigations.filter((i) => i.assetId === a?.id);
  const file = files.find((i) => i.id === params.get("file")) ?? files[0];
  const go = (asset: string, index: number, fileId = "") => {
    search("");
    set({ asset, tab: String(index), file: fileId });
  };
  const study = studies.find((t) => t.id === id);
  const x = a
    ? investigate(d, settings, a, cases ? 12 : Number(file?.period ?? 12))
    : null;
  return (
    <div className="desk studio">
      <h1>Engineering Studio</h1>
      <Tabs
        names={names}
        index={tab}
        set={(i) =>
          go(
            i === 4 && !studies.some((t) => t.id === a?.id)
              ? "PMP-001"
              : (a?.id ?? id),
            i,
            file?.id,
          )
        }
      />
      {cases ? (
        <div className="toolbar">
          {studies.map((t) => (
            <button
              className="badge"
              key={t.id}
              aria-pressed={t.id === id}
              onClick={() => go(t.id, 4)}
            >
              {t.title}
            </button>
          ))}
        </div>
      ) : (
        <div className="toolbar">
          <input
            type="search"
            placeholder="Search equipment"
            aria-label="Search equipment"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <Filter
            label="Equipment"
            items={rows.map((a) => ({ id: a.id, name: a.id + " · " + a.name }))}
            selected={a?.id ?? ""}
            all={false}
            set={(v) => go(v, tab)}
          />
          {!!file && (
            <Filter
              label="Saved investigations"
              items={files.map((f) => ({
                id: f.id,
                name: f.id + " · " + f.title,
              }))}
              selected={file.id}
              all={false}
              set={(v) => go(id === a?.id ? id : file.assetId, tab, v)}
            />
          )}
          {x && (
            <>
              <FileEditor x={x} open={(v) => go(x.a.id, 0, v)} />
              {file && (
                <FileEditor
                  x={x}
                  file={file}
                  open={(v) => go(x.a.id, tab, v)}
                />
              )}
              <Link to={"/assets?asset=" + encodeURIComponent(x.a.id)}>
                Asset Explorer ↗
              </Link>
            </>
          )}
        </div>
      )}
      {tab !== 5 && (
        <p>
          Simulated decision support only · No industrial approval or safety
          certification.{" "}
          {x && (
            <>
              {tag(x.a.id)} · {x.period[0]} – {x.period.at(-1)}
            </>
          )}
        </p>
      )}
      {!x ? (
        <p>Equipment unavailable. Check the search or asset register.</p>
      ) : tab === 5 ? (
        <Reports
          key={JSON.stringify([x.a.id, file?.id])}
          asset={x.a.id}
          file={file}
        />
      ) : (
        <div key={x.a.id + file?.id}>
          {!!x.safety.length && (
            <article>
              <h2 data-state="Critical">Separate safety review required</h2>
              {x.safety.map((f) => (
                <p key={f.id}>
                  {f.level} · {f.title} · {f.refs.join(", ")} · {f.suggestion}
                </p>
              ))}
              <Link to={"/safety?asset=" + encodeURIComponent(x.a.id)}>
                Review safety records ↗
              </Link>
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
          {tab === 0 && <Network x={x} />}
          {tab === 0 && file && <Notes file={file} />}
          {(tab === 0 || cases) && <Profile x={x} />}
          {tab === 1 && params.has("record") && (
            <Network key={params.get("record")} x={x} />
          )}
          {(tab === 1 || cases) && <Findings x={x} />}
          {((tab === 1 && !params.has("record")) || cases) && <Network x={x} />}
          {cases && study && (
            <article>
              <h2>Proposed intervention</h2>
              <p>{study.action}</p>
            </article>
          )}
          {(tab === 2 || tab === 3) &&
            (!file ? (
              <Focus asset={x.a}>
                <p>
                  Create an investigation to save and evaluate interventions.
                </p>
              </Focus>
            ) : tab === 2 ? (
              <Options file={file} x={x} />
            ) : (
              <Matrix file={file} x={x} />
            ))}
          {(tab === 2 || cases) && <Comparison x={x} />}
          {tab === 0 && (
            <article>
              <h2>Efficiency opportunities</h2>
              {!x.plans.length && <p>No efficiency scenarios on file.</p>}
              {x.plans.map(({ p, result }) => (
                <p key={p.id}>
                  {p.id} · {p.description} · {p.status} ·{" "}
                  {result ? (
                    <>{value(result.delta, "kWh/year")} estimated savings</>
                  ) : (
                    "Unavailable"
                  )}
                </p>
              ))}
              <button className="badge" onClick={() => go(x.a.id, 2, file?.id)}>
                Compare interventions →
              </button>
            </article>
          )}
          {cases && study && (
            <article>
              <h2>Implications and conclusion</h2>
              <p>{study.impact}</p>
              <p>
                {study.category === x.a.category
                  ? conclusion(x)
                  : "Reassess the equipment context."}
              </p>
              <button className="badge" onClick={() => go(x.a.id, 0)}>
                Investigate {x.a.id} →
              </button>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
