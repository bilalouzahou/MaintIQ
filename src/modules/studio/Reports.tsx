import { defaults } from "../../app/config";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { report, types, type Kind, type Config } from "../../reports/report";
import { csv, download } from "../../reports/export";
import { useStore } from "../../store";
import { Button } from "../../components/ui/button";
import { Grid, tag } from "../workstation/Shared";
import type { Investigation } from "../../models";
import "./reports.css";

export function Reports({
  asset,
  file,
}: {
  asset: string;
  file?: Investigation;
}) {
  const [params] = useSearchParams();
  const [kind, setKind] = useState<Kind>(
    () =>
      (Object.keys(types) as Kind[]).find((k) => k === params.get("kind")) ??
      "summary",
  );
  const [period, setPeriod] = useState<Config["period"]>(
    Number(file?.period ?? 12) as Config["period"],
  );
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");

  const [preview, show] = useState(false);
  const config = { kind, asset, period, title, author, file: file?.id };
  return (
    <>
      <div className="toolbar report-options">
        <label>
          Report type
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as Kind)}
          >
            {Object.entries(types).map(([k, name]) => (
              <option key={k} value={k}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Observation period
          <select
            value={period}
            onChange={(e) =>
              setPeriod(Number(e.target.value) as Config["period"])
            }
          >
            {[3, 6, 12].map((n) => (
              <option key={n} value={n}>
                {n} months
              </option>
            ))}
          </select>
        </label>
        <label>
          Report title
          <input
            placeholder="Use report type"
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          Author (optional)
          <input
            maxLength={100}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
        </label>
        <Button onClick={() => show(true)}>Preview report</Button>
      </div>
      {preview && <ReportPreview config={config} close={() => show(false)} />}
    </>
  );
}

function ReportPreview({
  config,
  close,
}: {
  config: Config;
  close: () => void;
}) {
  const { data, settings } = useStore();
  const { asset, kind, period } = config;
  const doc = report(data, settings, config);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const content = (
    <article className="report" data-kind={kind}>
      <div className="report-head">
        <img
          src="/brand/maintiq.svg"
          width="218"
          alt="MaintIQ — Maintenance with Intelligent Analysis"
        />
        <p>
          {doc.app !== defaults.name && doc.app + " · "}
          Engineering portfolio prototype · Simulated data
        </p>
        <h2>{doc.title}</h2>
        <p>
          {doc.title !== doc.type && doc.type + " · "}
          {tag(asset)} · {doc.name}
        </p>
        <p>
          Observation {doc.period} · Review {doc.asOf}
          {doc.author && " · By " + doc.author}
        </p>
      </div>
      <h3>Executive summary</h3>
      <p>{doc.summary}</p>
      {doc.sections.map((t, i) => (
        <section key={i}>
          <div className="flex items-center justify-between gap-2">
            <h3>{t.heading}</h3>
            {!!t.rows.length && (
              <button
                className="badge"
                aria-label={"Export CSV · " + t.heading}
                onClick={() =>
                  download(
                    ["maintiq", asset, kind, period, t.heading].join("-") +
                      ".csv",
                    csv(doc, i),
                    "text/csv",
                  )
                }
              >
                CSV
              </button>
            )}
          </div>
          {t.note && <p>{t.note}</p>}
          <Grid
            headers={t.headers}
            rows={t.rows.map((row) =>
              row.map((v) =>
                typeof v === "number"
                  ? v !== 0 && Math.abs(v) < 0.0001
                    ? v.toExponential(3)
                    : v.toLocaleString("en", { maximumFractionDigits: 4 })
                  : v || "—",
              ),
            )}
          />
        </section>
      ))}
      <h3>Engineering conclusion</h3>
      <p>{doc.conclusion}</p>
      <h3>Assumptions and limitations</h3>
      <p>{doc.limitations}</p>
    </article>
  );
  return (
    <>
      <dialog
        ref={dialog}
        className="report-preview"
        aria-label="Report preview"
        onClose={close}
      >
        <div className="toolbar">
          <Button onClick={() => window.print()}>Print / Save as PDF</Button>
          <Button variant="outline" onClick={() => dialog.current?.close()}>
            Close
          </Button>
        </div>
        {content}
      </dialog>
      {/* Print in normal document flow so a modal viewport cannot clip later pages. */}
      <div className="report-print">{content}</div>
    </>
  );
}
