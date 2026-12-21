import { RecordLink } from "../studio/Bridge";
import { asOf } from "../../app/config";
import {
  statuses,
  type CorrectiveAction as Action,
  type Asset,
} from "../../models";
import { commit, useStore } from "../../store";
import { late, verified } from "../../engineering/safety";
import { Field, Editor, Grid, replace, tag, uid, type Read } from "./Shared";
export function Equipment({
  assets,
  id,
  optional = false,
}: {
  assets: Asset[];
  id?: string;
  optional?: boolean;
}) {
  return (
    <Field
      name="assetId"
      label="Equipment"
      initial={id ?? (optional ? "" : assets[0]?.id)}
      optional={optional}
      items={assets.map((a) => ({ id: a.id, name: a.id + " · " + a.name }))}
    />
  );
}
export function ActionFields({
  a,
  description,
}: {
  a?: Action;
  description?: string;
}) {
  return (
    <>
      <h3 className="col-span-full">Action · {a?.id ?? "New"}</h3>
      <Field
        name="action"
        label="Recommended action"
        initial={a?.action ?? description}
      />
      <Field
        name="type"
        label="Action type"
        items={["Corrective", "Preventive"]}
        initial={a?.type}
      />
      <Field
        name="priority"
        label="Priority"
        items={["Low", "Medium", "High", "Urgent"]}
        initial={a?.priority ?? "Medium"}
      />
      <Field name="owner" label="Responsible person" initial={a?.owner} />
      <Field
        name="date"
        type="date"
        max={asOf}
        label="Created"
        initial={a?.date ?? asOf}
      />
      <Field name="due" type="date" label="Deadline" initial={a?.due} />
      <Field
        name="status"
        label="Action status"
        items={statuses}
        initial={a?.status}
      />
      <Field
        name="completion"
        optional
        type="date"
        max={asOf}
        label="Completion date"
        initial={a?.completion}
      />
      <Field
        name="evidence"
        optional
        label="Completion evidence"
        initial={a?.evidence}
      />
      <Field
        name="verification"
        optional
        label="Effectiveness review"
        initial={a?.verification}
      />
    </>
  );
}
type Link = Pick<Action, "assetId" | "source" | "sourceId" | "itemId">;
export function readAction(get: Read, link: Link, a?: Action): Action {
  return {
    ...link,
    id: a?.id ?? uid("CA"),
    action: get("action"),
    owner: get("owner"),
    due: get("due"),
    date: get("date"),
    completion: get("completion") || undefined,
    evidence: get("evidence"),
    verification: get("verification"),
    status: get("status") as Action["status"],
    type: get("type") as Action["type"],
    priority: get("priority") as Action["priority"],
  };
}
function ActionEditor({
  link,
  a,
  description,
  label,
}: {
  link: Link;
  a?: Action;
  description?: string;
  label: string;
}) {
  const d = useStore((s) => s.data);
  return (
    <Editor
      title={link.sourceId + " · " + (description ?? a?.action)}
      label={label}
      save={(get) =>
        commit({ ...d, actions: replace(d.actions, readAction(get, link, a)) })
      }
    >
      <ActionFields a={a} description={description} />
    </Editor>
  );
}
export function Linked({
  link,
  description,
}: {
  link: Link;
  description: string;
}) {
  const actions = useStore((s) => s.data.actions).filter(
    (a) =>
      a.source === link.source &&
      a.sourceId === link.sourceId &&
      a.itemId === link.itemId,
  );
  return (
    <div className="grid gap-1">
      {actions.map((a) => (
        <ActionEditor
          key={a.id}
          link={link}
          a={a}
          label={a.id + " · " + a.status}
        />
      ))}
      {(!link.itemId || actions.length < 2) && (
        <ActionEditor
          label={actions.length ? "Add another" : "Assign action"}
          link={link}
          description={description}
        />
      )}
    </div>
  );
}
export function Actions({ rows }: { rows: Action[] }) {
  return (
    <>
      {" "}
      <section className="stages">
        {Array.from(new Set(rows.map((r) => r.status))).map((status) => {
          const count = rows.filter((r) => r.status === status).length;
          return (
            <label key={status}>
              {status} · {count}
              <progress max={rows.length} value={count} />
            </label>
          );
        })}
      </section>
      <Grid
        headers={[
          "ID",
          "Equipment",
          "Source",
          "Action",
          "Priority",
          "Owner",
          "Deadline",
          "Status",
          "Effectiveness",
          "Update",
        ]}
        rows={rows.map((a) => [
          <RecordLink row={a} table="actions" />,
          tag(a.assetId),
          [a.source, a.sourceId, a.itemId].join(" "),
          a.type + " · " + a.action,
          a.priority,
          a.owner,
          <span data-state={late(a) ? "High" : ""}>
            {a.due}
            {late(a) ? " · Overdue" : ""}
          </span>,
          a.status,
          verified(a) ? "Verified" : "Unverified",
          <ActionEditor link={a} a={a} label="Edit" />,
        ])}
      />
    </>
  );
}
