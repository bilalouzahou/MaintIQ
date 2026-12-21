import { Fragment } from "react";
import { Link } from "react-router-dom";
import { compliance } from "../../engineering/safety";
import { ListTree, CalendarClock, TriangleAlert } from "lucide-react";
import { useStore } from "../../store";
import type { Result } from "./Inspector";
import { months, asOf } from "../../app/config";
export function Logs({
  r,
  period,
  choose,
}: {
  r: Result;
  period: number;
  choose: (id: string) => void;
}) {
  const d = useStore((s) => s.data);
  const events = [
    ...d.orders
      .filter((o) => o.completion)
      .map((o) => ({
        ...o,
        date: o.completion!,
        message:
          o.type === "Preventive"
            ? "Preventive work completed"
            : "Repair · " +
              (d.failures.find((f) => f.orderId === o.id)?.cause ??
                "Cause unavailable"),
        level: o.type === "Preventive" ? "Normal" : "Watch",
      })),
    ...d.inspections.map((i) => {
      const c = compliance(i.items);
      return {
        ...i,
        message: c.failed.length
          ? "Inspection failed"
          : !c.complete
            ? "Inspection incomplete"
            : c.assessed
              ? "Inspection passed"
              : "No applicable checks",
        level: c.failed.length
          ? "Critical"
          : c.complete && c.assessed
            ? "Normal"
            : "Watch",
      };
    }),
    ...d.incidents.map((i) => ({
      ...i,
      message:
        (i.nearMiss ? "Near miss" : "Incident") +
        (i.status !== "Closed" ? " · Open" : " · Closed"),
      level: i.status !== "Closed" ? "Critical" : "Watch",
    })),
  ]
    .filter(
      (e) =>
        r.assets.some((a) => a.id === e.assetId) &&
        months.slice(-period).includes(e.date.slice(0, 7)),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const tasks = [...r.overdue, ...r.upcoming];
  return (
    <div className="logs">
      <article>
        <h2>
          <ListTree />
          Engineering event log<small>{events.length} events</small>
        </h2>
        <div>
          {events.map((e) => (
            <button key={e.id} onClick={() => choose(e.assetId)}>
              <time>{e.date}</time>
              <span className="asset-id">{e.assetId}</span>
              <i data-state={e.level} />
              {e.message}
            </button>
          ))}
          {!events.length && <p>No recorded events</p>}
        </div>
      </article>
      <article>
        <h2>
          <TriangleAlert />
          Active alerts<small>{r.alerts.length}</small>
        </h2>
        <div>
          {r.alerts.map((a, i) => (
            <Fragment key={i}>
              <button
                key={i}
                disabled={!a.assetId}
                onClick={() => choose(a.assetId)}
              >
                <i data-state={a.level} />
                <span className="asset-id">{a.assetId || "Site"}</span>
                {a.message}
                <small data-state={a.level}>{a.level}</small>
              </button>
              {a.assetId && a.level === "Critical" && (
                <Link
                  className="text-[var(--accent)]"
                  to={"/studio?tab=1&asset=" + encodeURIComponent(a.assetId)}
                >
                  Investigate {a.assetId} ↗
                </Link>
              )}
            </Fragment>
          ))}
          {!r.alerts.length && <p>No active alerts</p>}
        </div>
      </article>
      <article>
        <h2>
          <CalendarClock />
          Maintenance timeline<small>{r.overdue.length} overdue</small>
        </h2>
        <div>
          {tasks.map((t) => (
            <button key={t.id} onClick={() => choose(t.assetId)}>
              <time data-state={t.due < asOf ? "High" : ""}>{t.due}</time>
              <span className="asset-id">{t.assetId}</span>
              {t.task}
            </button>
          ))}
          {!tasks.length && <p>No outstanding tasks</p>}
        </div>
      </article>
    </div>
  );
}
