import { Timeline } from "../../components/visual/Instruments";
import { useState } from "react";
import { asOf } from "../../app/config";
import {
  MaintenanceTask,
  WorkOrder,
  FailureRecord,
  type Asset,
} from "../../models";
import { schedule, overdue } from "../../engineering/reliability";
import { useStore, commit } from "../../store";
import {
  Editor,
  Field,
  replace,
  uid,
  Grid,
  value,
  tag,
  type Read,
} from "./Shared";

function Equipment({
  assetId,
  change,
}: {
  assetId: string;
  change?: (id: string) => void;
}) {
  const assets = useStore((s) => s.data.assets);
  return (
    <Field
      name="assetId"
      label="Equipment"
      items={assets.map((a) => ({ id: a.id, name: a.id + " · " + a.name }))}
      initial={assetId}
      change={change}
    />
  );
}
function Assignment({ row }: { row?: MaintenanceTask | WorkOrder }) {
  return (
    <>
      <Field
        name="type"
        label="Maintenance type"
        items={MaintenanceTask.shape.type.options}
        initial={row?.type}
      />
      <Field
        name="priority"
        label="Priority"
        items={MaintenanceTask.shape.priority.options}
        initial={row?.priority ?? "Medium"}
      />
      <Field name="technician" label="Technician" initial={row?.technician} />
    </>
  );
}
function assignment(get: Read) {
  return {
    assetId: get("assetId"),
    type: get("type"),
    priority: get("priority"),
    technician: get("technician"),
  };
}
function TaskEditor({ row, asset }: { row?: MaintenanceTask; asset: string }) {
  const d = useStore((s) => s.data);
  return (
    <Editor
      label={row ? "Edit / complete" : "New task"}
      title={row?.id ?? "New task"}
      save={(get) => {
        const next = MaintenanceTask.parse({
          ...row,
          ...assignment(get),
          id: row?.id ?? uid("T"),
          task: get("task"),
          due: get("due"),
          durationH: +get("durationH"),
          intervalDays: +get("intervalDays"),
          completed: get("status") === "Completed",
        });
        commit(schedule(d, next));
      }}
    >
      <Equipment assetId={row?.assetId ?? asset} />
      <Assignment row={row} />
      <Field name="task" label="Task" initial={row?.task} />
      <Field name="due" label="Due date" type="date" initial={row?.due} />
      <Field
        name="durationH"
        label="Estimated duration (h)"
        type="number"
        initial={row?.durationH}
      />
      <Field
        name="intervalDays"
        label="Interval (days, 0 for once)"
        type="number"
        initial={row?.intervalDays ?? 0}
      />
      <Field name="status" label="Status" items={["Open", "Completed"]} />
      <p>
        Completion closes this entry. Recurrence runs from the later of the due
        date and {asOf}.
      </p>
    </Editor>
  );
}
export function Tasks({ assets }: { assets: Asset[] }) {
  const tasks = useStore((s) => s.data.tasks)
    .filter((t) => assets.some((a) => a.id === t.assetId))
    .sort((a, b) => a.due.localeCompare(b.due));
  return (
    <article>
      <h2>Maintenance timeline · {asOf}</h2>
      <Timeline
        title="Due dates"
        items={tasks.map((t) => ({
          date: t.due,
          label: t.assetId,
          detail:
            t.task +
            " · " +
            (t.completed ? "Completed" : overdue(t) ? "Overdue" : "Open"),
        }))}
      />
      <TaskEditor asset={assets[0]?.id} />
      <Grid
        headers={[
          "Due",
          "Status",
          "Asset",
          "Task",
          "Type",
          "Technician",
          "Priority",
          "Estimate",
          "Interval",
          "Action",
        ]}
        rows={tasks.map((t) => [
          t.due,
          <span data-state={overdue(t) ? "High" : ""}>
            {t.completed ? "Completed" : overdue(t) ? "Overdue" : "Open"}
          </span>,
          tag(t.assetId),
          t.task,
          t.type,
          t.technician,
          t.priority,
          value(t.durationH, "h"),
          t.intervalDays ? t.intervalDays + " days" : "Once",
          !t.completed && <TaskEditor key={t.id} row={t} asset={t.assetId} />,
        ])}
      />
    </article>
  );
}
function OrderEditor({ row, asset }: { row?: WorkOrder; asset: string }) {
  const d = useStore((s) => s.data);
  const [id, set] = useState(row?.assetId ?? asset);
  return (
    <Editor
      onOpen={() => set(row?.assetId ?? asset)}
      label={row ? "Edit" : "New work order"}
      title={row?.id ?? "New work order"}
      save={(get) => {
        const order = WorkOrder.parse({
          ...assignment(get),
          id: row?.id ?? uid("WO"),
          taskId: get("taskId") || undefined,
          problem: get("problem"),
          planned: get("planned"),
          start: get("start") || undefined,
          date: get("start") || get("planned"),
          completion: get("completion") || undefined,
          status: get("status"),
          repairH: get("repairH") ? +get("repairH") : null,
          downtimeH: +get("downtimeH"),
          costEUR: +get("costEUR"),
          notes: get("notes"),
        });
        commit({ ...d, orders: replace(d.orders, order) });
      }}
    >
      <Equipment assetId={row?.assetId ?? asset} change={set} />
      <Assignment row={row} />
      <Field
        name="taskId"
        label="Related task (same type)"
        optional
        items={d.tasks
          .filter((t) => t.assetId === id)
          .map((t) => ({ id: t.id, name: t.task + " · " + t.due }))}
        initial={row?.taskId}
      />
      <Field name="problem" label="Problem / scope" initial={row?.problem} />
      <Field
        name="status"
        label="Status"
        items={WorkOrder.shape.status.options}
        initial={row?.status}
      />
      <Field
        name="planned"
        label="Planned start"
        type="date"
        initial={row?.planned}
      />
      <Field
        name="start"
        label="Actual start"
        optional
        type="date"
        max={asOf}
        initial={row?.start}
      />
      <Field
        name="completion"
        label="Completion"
        optional
        type="date"
        max={asOf}
        initial={row?.completion}
      />
      <Field
        name="repairH"
        label="Active repair (h, blank if unknown)"
        type="number"
        optional
        initial={row?.repairH}
      />
      <Field
        name="downtimeH"
        label="Total downtime (h)"
        type="number"
        initial={row?.downtimeH ?? 0}
      />
      <Field
        name="costEUR"
        label="Maintenance cost (€)"
        type="number"
        initial={row?.costEUR ?? 0}
      />
      <Field
        name="notes"
        label="Resolution (required on completion)"
        optional
        initial={row?.notes}
      />
      <p>
        Use actual start for ongoing work. Link corrective orders from Failure
        analysis. Close tasks separately.
      </p>
    </Editor>
  );
}
export function Orders({ assets }: { assets: Asset[] }) {
  const d = useStore((s) => s.data);
  const rows = d.orders
    .filter((o) => assets.some((a) => a.id === o.assetId))
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <article>
      <h2>Work orders · all dates</h2>
      <Timeline
        title="Order sequence"
        items={rows.map((o) => ({
          date: o.date,
          label: o.assetId,
          detail: o.id + " · " + o.type + " · " + o.status,
        }))}
      />
      <OrderEditor asset={assets[0]?.id} />
      <Grid
        headers={[
          "Order",
          "Asset",
          "Status",
          "Action",
          "Type",
          "Problem",
          "Priority",
          "Technician",
          "Plan",
          "Start",
          "Completed",
          "Repair",
          "Downtime",
          "Cost",
          "Resolution",
          "Task",
          "Failure",
        ]}
        rows={rows.map((o) => [
          o.id,
          tag(o.assetId),
          o.status,
          <OrderEditor key={o.id} row={o} asset={o.assetId} />,
          o.type,
          o.problem,
          o.priority,
          o.technician,
          o.planned,
          o.start,
          o.completion,
          value(o.repairH, "h"),
          value(o.downtimeH, "h"),
          value(o.costEUR, "€"),
          o.notes,
          d.tasks.find((t) => t.id === o.taskId)?.task,
          d.failures.find((f) => f.orderId === o.id)?.cause,
        ])}
      />
    </article>
  );
}
export function FailureEditor({
  row,
  asset,
}: {
  row?: FailureRecord;
  asset: string;
}) {
  const d = useStore((s) => s.data);
  const [id, set] = useState(row?.assetId ?? asset);
  return (
    <Editor
      onOpen={() => set(row?.assetId ?? asset)}
      label={row ? "Edit" : "New failure"}
      title={row?.id ?? "New failure"}
      save={(get) => {
        const f = FailureRecord.parse({
          id: row?.id ?? uid("FL"),
          assetId: get("assetId"),
          date: get("date"),
          orderId: get("orderId") || undefined,
          cause: get("cause"),
        });
        commit({ ...d, failures: replace(d.failures, f) });
      }}
    >
      <Equipment assetId={row?.assetId ?? asset} change={set} />
      <Field
        name="date"
        label="Failure date"
        type="date"
        max={asOf}
        min="2025-01-01"
        initial={row?.date ?? asOf}
      />
      <Field name="cause" label="Cause" initial={row?.cause} />
      <Field
        name="orderId"
        label="Corrective order on or after failure"
        optional
        initial={row?.orderId}
        items={d.orders
          .filter(
            (o) =>
              o.assetId === id &&
              o.type === "Corrective" &&
              !d.failures.some((f) => f.orderId === o.id && f.id !== row?.id),
          )
          .map((o) => ({ id: o.id, name: o.id + " · " + o.date }))}
      />
    </Editor>
  );
}
