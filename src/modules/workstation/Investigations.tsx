import { Links, Timeline } from "../../components/visual/Instruments";
import { RecordLink } from "../studio/Bridge";
import { useState } from "react";
import { asOf } from "../../app/config";
import { checklist } from "../../data/safety";
import { compliance } from "../../engineering/safety";
import { outcomes, type Incident, type SafetyInspection } from "../../models";
import { commit, useStore } from "../../store";
import { Equipment, Linked } from "./Actions";
import { Editor, Field, Grid, replace, uid, tag, value } from "./Shared";
function Findings({
  report,
  audit,
  inspection,
}: {
  report?: Incident;
  audit?: SafetyInspection;
  inspection: boolean;
}) {
  const [rows, set] = useState<
    { id: string; label?: string; result?: (typeof outcomes)[number] }[]
  >(() =>
    inspection
      ? (audit?.items ?? checklist.map((label) => ({ label, id: uid("I") })))
      : (report?.whys ?? []),
  );
  return (
    <section className="col-span-full">
      <h3>
        {inspection
          ? "Checklist"
          : "5 Whys · Follow each causal branch as far as evidence supports"}
      </h3>
      <input
        type="hidden"
        name="ids"
        value={JSON.stringify(rows.map((r) => r.id))}
      />
      {rows.map(({ id }, i) => {
        const w = report?.whys.find((w) => w.id === id);
        const row = rows[i];
        return (
          <fieldset className="fields border rounded p-2" key={id}>
            <legend>
              {inspection ? "Check" : "Why"} {i + 1} · {id}
            </legend>
            {inspection ? (
              <>
                <Field
                  name={id + "label"}
                  label="Inspection item"
                  initial={"label" in row ? row.label : ""}
                />
                <Field
                  name={id + "result"}
                  label="Outcome"
                  items={outcomes}
                  initial={row.result ?? "Not assessed"}
                />
              </>
            ) : (
              <>
                <Field
                  name={id + "question"}
                  label="Question"
                  initial={w?.question}
                />
                <Field
                  name={id + "answer"}
                  label="Answer"
                  initial={w?.answer}
                />
                <Field
                  name={id + "evidence"}
                  label="Supporting evidence"
                  initial={w?.evidence}
                />
                <Field
                  name={id + "cause"}
                  label="Root cause if identified"
                  optional
                  initial={w?.cause}
                />
              </>
            )}
            <button
              type="button"
              onClick={() => set(rows.filter((r) => r.id !== id))}
            >
              Remove
            </button>
          </fieldset>
        );
      })}
      <button
        className="border p-2 rounded"
        type="button"
        onClick={() =>
          set([...rows, { id: uid(inspection ? "I" : "W"), label: "" }])
        }
      >
        {inspection ? "Add item" : "Add why"}
      </button>
    </section>
  );
}
export function ReportEditor({
  report,
  audit,
  inspection = false,
  asset,
}: {
  report?: Incident;
  audit?: SafetyInspection;
  inspection?: boolean;
  asset?: string;
}) {
  const d = useStore((s) => s.data),
    record = report ?? audit;
  const title = inspection ? "Safety inspection" : "Incident or near miss";
  return (
    <Editor
      title={title + " · " + (record?.id ?? "New")}
      label={record ? "Edit" : inspection ? "New inspection" : "Report event"}
      save={(get) => {
        const base = {
          assetId: get("assetId"),
          date: get("date"),
          id: record?.id ?? uid(inspection ? "SI" : "IN"),
        };
        const ids = JSON.parse(get("ids")) as string[];
        if (inspection)
          commit({
            ...d,
            inspections: replace(d.inspections, {
              ...base,
              items: ids.map((id) => ({
                id,
                label: get(id + "label"),
                result: get(id + "result") as (typeof outcomes)[number],
              })),
            }),
          });
        else
          commit({
            ...d,
            incidents: replace(d.incidents, {
              ...base,
              nearMiss: get("kind") === "Near miss",
              location: get("location"),
              description: get("description"),
              actual: get("actual"),
              potential: get("potential"),
              immediate: get("immediate"),
              status: get("status") as Incident["status"],
              investigator: get("investigator"),
              factors: get("factors"),
              whys: ids.map((id) => ({
                id,
                question: get(id + "question"),
                answer: get(id + "answer"),
                evidence: get(id + "evidence"),
                cause: get(id + "cause"),
              })),
            }),
          });
      }}
    >
      <Equipment
        assets={d.assets}
        id={record?.assetId ?? (asset || undefined)}
      />
      <Field
        name="date"
        label="Event date"
        type="date"
        max={asOf}
        initial={record?.date ?? asOf}
      />
      {!inspection && (
        <>
          <Field
            name="kind"
            label="Event type"
            items={["Incident", "Near miss"]}
            initial={report?.nearMiss ? "Near miss" : "Incident"}
          />
          <Field name="location" label="Location" initial={report?.location} />
          <Field
            name="description"
            label="Description"
            initial={report?.description}
          />
          <Field
            name="actual"
            label="Actual consequences"
            initial={report?.actual}
          />
          <Field
            name="potential"
            label="Potential consequences"
            initial={report?.potential}
          />
          <Field
            name="immediate"
            label="Immediate actions"
            initial={report?.immediate}
          />
          <Field
            name="factors"
            label="Contributing factors"
            initial={report?.factors}
          />
          <Field
            name="investigator"
            label="Responsible investigator"
            initial={report?.investigator}
          />
          <Field
            name="status"
            label="Investigation status"
            items={["Reported", "Investigating", "Closed"]}
            initial={report?.status}
          />
        </>
      )}
      <Findings inspection={inspection} report={report} audit={audit} />
    </Editor>
  );
}
export function Reports({ rows }: { rows: Incident[] }) {
  const [id, set] = useState("");
  const incident = rows.find((r) => r.id === id) ?? rows[0];
  return (
    <>
      {incident && (
        <Links
          nodes={[
            { name: "Event", detail: incident.description },
            ...incident.whys
              .filter((w) => w.cause)
              .map((w, i) => ({ name: "Why " + (i + 1), detail: w.cause })),
            {
              name: "Investigation",
              detail: incident.investigator + " · " + incident.status,
            },
          ]}
        >
          <select
            aria-label="Inspect incident"
            value={incident.id}
            onChange={(e) => set(e.target.value)}
          >
            {rows.map((r) => (
              <option key={r.id} value={r.id}>
                {r.date} · {r.assetId} · {r.id}
              </option>
            ))}
          </select>
          <p>{incident.description}</p>
        </Links>
      )}
      <Grid
        headers={[
          "ID",
          "Equipment",
          "Date",
          "Type",
          "Event",
          "Investigator",
          "Status",
          "Investigation",
          "Root causes and actions",
        ]}
        rows={rows.map((r) => [
          <RecordLink row={r} table="incidents" />,
          tag(r.assetId),
          r.date,
          r.nearMiss ? "Near miss" : "Incident",
          r.description,
          r.investigator,
          r.status,
          <ReportEditor report={r} />,
          r.whys
            .filter((w) => w.cause)
            .map((w) => (
              <div key={w.id}>
                {w.cause}
                <Linked
                  link={{
                    source: "incidents",
                    sourceId: r.id,
                    assetId: r.assetId,
                    itemId: w.id,
                  }}
                  description={"Address " + w.cause}
                />
              </div>
            )),
        ])}
      />
    </>
  );
}
export function Inspections({ rows }: { rows: SafetyInspection[] }) {
  return (
    <>
      <Timeline
        title="Inspection history"
        items={rows.map((r) => ({
          date: r.date,
          label: r.assetId,
          detail:
            r.id + " · " + compliance(r.items).failed.length + " failed checks",
        }))}
      />
      <p>
        Compliance counts assessed applicable items only. Completion counts all
        recorded outcomes except “Not assessed”.
      </p>
      <Grid
        headers={[
          "ID",
          "Equipment",
          "Date",
          "Completion",
          "Assessed compliance",
          "Checklist",
          "Failed items and actions",
        ]}
        rows={rows.map((r) => {
          const c = compliance(r.items);
          return [
            <RecordLink row={r} table="inspections" />,
            tag(r.assetId),
            r.date,
            <>
              <progress max={100} value={c.completion ?? 0} />{" "}
              {value(c.completion, "%")}{" "}
              {c.complete ? "Complete" : "Incomplete"}
            </>,
            value(c.percent, "%"),
            <ReportEditor inspection audit={r} />,
            c.failed.map((i) => (
              <div key={i.id}>
                {i.label}
                <Linked
                  link={{
                    source: "inspections",
                    sourceId: r.id,
                    itemId: i.id,
                    assetId: r.assetId,
                  }}
                  description={"Correct " + i.label}
                />
              </div>
            )),
          ];
        })}
      />
    </>
  );
}
