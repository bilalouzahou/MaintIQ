import { Equipment } from "../../components/visual/Equipment";
import { Timeline } from "../../components/visual/Instruments";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { metrics, specs, sources } from "../../models";
import { useStore } from "../../store";
import { origin, type Analysis } from "../../engineering/studio";
import { priority, score, compliance } from "../../engineering/safety";
import { Grid, value, tag, Filter } from "../workstation/Shared";
export type Props = { x: Analysis };
export function Network({ x }: { x: Analysis }) {
  const [params] = useSearchParams();
  const [key, set] = useState(params.get("record") ?? "");
  const current = x.records.find((r) => r.id === key) ?? x.records[0];
  return (
    <article>
      <h2>Evidence map · {tag(x.a.id)}</h2>
      <p>
        Lines indicate stored equipment links. Select a branch and record to
        inspect it. Common equipment does not establish causation.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="network technical-stage relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 items-center">
          <svg
            className="absolute w-full h-full pointer-events-none"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            {sources.map(
              (t, i) =>
                x.records.some((r) => r.table === t) && (
                  <line
                    key={t}
                    x1="50"
                    y1="50"
                    x2={i % 2 ? 85 : 15}
                    y2={((Math.floor(i / 2) + 0.5) * 100) / 7}
                    stroke={
                      current?.table === t ? "var(--accent)" : "var(--muted)"
                    }
                    strokeWidth={current?.table === t ? 3 : 1}
                    vectorEffect="non-scaling-stroke"
                  />
                ),
            )}
          </svg>
          <div className="relative col-start-2 row-start-1 row-span-7 hub">
            <Equipment asset={x.a} />
            {tag(x.a.id)}
          </div>
          {sources.map((t, i) => {
            const rows = x.records.filter((r) => r.table === t);
            return (
              <button
                key={t}
                className="relative station bg-[var(--canvas)] disabled:opacity-50"
                style={{
                  gridColumn: i % 2 ? 3 : 1,
                  gridRow: 1 + Math.floor(i / 2),
                }}
                disabled={!rows.length}
                aria-pressed={current?.table === t}
                onClick={() => set(rows[0].id)}
              >
                {t === "fmea" ? "FMEA" : t[0].toUpperCase() + t.slice(1)} ·{" "}
                {rows.length}
              </button>
            );
          })}
        </div>
        <div className="min-w-0">
          {current ? (
            <>
              <div className="toolbar">
                <Filter
                  label="Evidence"
                  items={x.records}
                  all={false}
                  selected={current.id}
                  set={set}
                />
                <Link
                  to={
                    "/" +
                    origin[current.table] +
                    "&asset=" +
                    encodeURIComponent(x.a.id)
                  }
                >
                  Open source ↗
                </Link>
              </div>
              <Grid
                headers={["Field", "Stored value"]}
                rows={Object.entries(current.record).map(([k, v]) => [
                  k,
                  typeof v === "object" && v ? (
                    JSON.stringify(v)
                  ) : typeof v === "number" ? (
                    <span title={String(v)}>
                      {v.toLocaleString(undefined, {
                        maximumSignificantDigits: 10,
                      })}
                    </span>
                  ) : (
                    String(v ?? "—")
                  ),
                ])}
              />
            </>
          ) : (
            <p>No linked records.</p>
          )}
        </div>
      </div>
    </article>
  );
}
export function Findings({ x }: { x: Analysis }) {
  const [params] = useSearchParams();
  return (
    <article>
      <h2>Rule findings · {x.findings.length}</h2>
      <Timeline
        title="Evidence sequence"
        items={x.findings.map((f) => ({
          date: f.date,
          label: f.domain,
          detail: f.title + " · " + f.suggestion,
        }))}
      />
      <p>
        Screening hypotheses as of the simulation date. Limits use the latest
        available sample. Open a finding for the rule and source keys.
      </p>
      {x.findings.map((f) => (
        <details key={f.id} className="py-2 border-b border-[var(--line)]">
          <summary className="cursor-pointer">
            <span data-state={f.level === "Critical" ? "Critical" : "Watch"}>
              {f.level}
            </span>{" "}
            · {f.domain} · {f.title} · {f.date}
          </summary>
          <p>
            {f.rule} · {f.suggestion}
          </p>
          <p>
            {f.assumption}. {f.limitation}.
          </p>
          <p>
            {f.refs.map((ref) => (
              <Link
                className="mr-2"
                key={ref}
                to={
                  "/studio?" +
                  new URLSearchParams({
                    asset: x.a.id,
                    tab: "1",
                    record: ref,
                    file: params.get("file") ?? "",
                  })
                }
              >
                {ref} ↗
              </Link>
            ))}
          </p>
        </details>
      ))}
      {!x.findings.length && <p>No supported triggers. Check data coverage.</p>}
    </article>
  );
}
export function Profile({ x }: { x: Analysis }) {
  const { a, report: r, design, energy: e } = x;
  const d = useStore((s) => s.data);
  const vibration = d.measurements
    .filter((m) => m.assetId === a.id)
    .sort((u, v) => u.timestamp.localeCompare(v.timestamp));
  const max = Math.max(
    a.limits.vibrationMmS[1],
    ...vibration.map((m) => m.vibrationMmS),
  );
  return (
    <>
      <article>
        <h2>
          {tag(a.id)} {a.name} · {a.category}
        </h2>
        <p>
          {d.facilities.find((f) => f.id === a.facilityId)?.name} · {a.location}{" "}
          · {a.manufacturer} {a.model} · {value(a.ratedKW, "kW")} · {a.status} ·
          Condition {a.condition} · Criticality {a.criticality}
        </p>
        <p>
          {specs[a.category].map((k, i) => (
            <span key={k}>
              {k} {value(a.values[i])} ·{" "}
            </span>
          ))}
          {design.label} {value(design.n, design.u)}
        </p>
        <h2>
          {x.period[0]} – {x.period.at(-1)} · simulated history
        </h2>
        <Grid
          headers={[
            "Exposure",
            "Failures",
            "MTBF",
            "MTTR",
            "Observed",
            "Est. inherent",
            "Downtime",
            "Maintenance",
          ]}
          rows={[
            [
              value(r.hours, "h"),
              r.failures.length,
              value(r.mtbf, "h"),
              value(r.mttr, "h"),
              value(r.availability, "%"),
              value(r.inherent, "%"),
              value(r.downtime, "h"),
              value(r.costEUR, "EUR"),
            ],
          ]}
        />
        <p>
          Estimated electricity · {x.count} of {x.period.length} months logged ·{" "}
          {value(e?.kWh ?? null, "kWh")} · {value(e?.eur ?? null, "EUR")} ·{" "}
          {value(e?.kg ?? null, "kg CO₂e")} · Load {value(e?.load ?? null, "%")}
          . Dashes indicate unavailable values.
        </p>
        <Grid
          headers={[
            "Latest channel",
            "Date",
            "Reading",
            "Watch / critical",
            "State",
          ]}
          rows={x.channels.map(({ key, level, point }) => [
            metrics[key],
            point?.date ?? "—",
            value(point?.value ?? null),
            a.limits[key].join(" / "),
            level,
          ])}
        />
        {!!vibration.length && (
          <>
            <h3>Vibration · 2025 samples in time order · mm/s</h3>
            <div className="flex gap-1 items-end h-28">
              {vibration.map((m) => (
                <div
                  key={m.id}
                  title={m.timestamp + " · " + m.vibrationMmS + " mm/s"}
                  className="flex-1"
                  style={{
                    height: (m.vibrationMmS / max) * 100 + "%",
                    background:
                      m.vibrationMmS >= a.limits.vibrationMmS[1]
                        ? "var(--red)"
                        : m.vibrationMmS >= a.limits.vibrationMmS[0]
                          ? "var(--amber)"
                          : "var(--accent)",
                  }}
                />
              ))}
            </div>
            <p>
              Watch ≥ {value(a.limits.vibrationMmS[0], "mm/s")} · Critical ≥{" "}
              {value(a.limits.vibrationMmS[1], "mm/s")} · Peak{" "}
              {value(Math.max(...vibration.map((m) => m.vibrationMmS)), "mm/s")}
            </p>
          </>
        )}
      </article>
      <article>
        <h2>Failure and service evidence</h2>
        <Grid
          headers={["Failure", "Date", "Cause", "Order"]}
          rows={r.failures.map((f) => [
            f.id,
            f.date,
            f.cause,
            f.orderId ?? "—",
          ])}
        />
        <Grid
          headers={["Order", "Start", "Problem", "Resolution"]}
          rows={r.orders.map((o) => [o.id, o.start, o.problem, o.notes])}
        />
        <Grid
          headers={["Task", "Due", "Requirement", "State"]}
          rows={x.tasks.map((t) => [
            t.id,
            t.due,
            t.task,
            t.completed ? "Complete" : "Open",
          ])}
        />
      </article>
      <article>
        <h2>Safety and failure modes · current register</h2>
        <Grid
          headers={[
            "Mode",
            "Cause / effect",
            "Controls",
            "Severity",
            "RPN → revised",
            "Recommendation",
          ]}
          rows={x.modes.map(({ f, action }) => [
            f.id + " · " + f.mode,
            f.cause + " · " + f.local,
            f.prevention + " · " + f.detectionControl,
            f.severity,
            priority(f) + " → " + priority(f.revised),
            action.action + " · " + action.status,
          ])}
        />
        {x.risks.map(({ h, r, active, residual, controls }) => (
          <section key={h.id}>
            <h3>
              {h.id} · {h.description} · {h.status}
            </h3>
            <p>
              {h.personnel} · {h.scenario} · {h.consequences}
            </p>
            <p>
              Initial {r.likelihood} × {r.severity} = {score(r)} · Residual{" "}
              {r.residual.likelihood} × {r.residual.severity} = {residual} ·
              Active {active}. {r.justification}
            </p>
            <Grid
              headers={[
                "Stage",
                "Hierarchy",
                "Measure",
                "State",
                "Verification",
              ]}
              rows={controls.map((c) => [
                c.stage,
                c.level,
                c.control,
                c.status,
                c.verification || "—",
              ])}
            />
          </section>
        ))}
        {!x.risks.length && <p>No linked hazard assessments.</p>}
        <Grid
          headers={[
            "Inspection",
            "Date",
            "Compliance",
            "Failures",
            "Functional checks",
          ]}
          rows={x.inspections.map((i) => [
            i.id,
            i.date,
            value(compliance(i.items).percent, "%"),
            compliance(i.items)
              .failed.map((t) => t.label)
              .join(", ") || "None recorded",
            i.items
              .filter((t) => t.label.includes("·"))
              .map((t) => t.label + " · " + t.result)
              .join(", ") || "—",
          ])}
        />
        <Grid
          headers={["Event", "Date", "Description", "Status"]}
          rows={x.incidents.map((i) => [
            i.nearMiss ? "Near miss" : "Incident",
            i.date,
            i.description,
            i.status,
          ])}
        />
        <Grid
          headers={[
            "Action",
            "Source",
            "Work",
            "Due",
            "Status",
            "Evidence / review",
          ]}
          rows={x.actions.map((c) => [
            c.id,
            c.sourceId,
            c.action,
            c.due,
            c.status,
            [c.evidence, c.verification].filter(Boolean).join(" · ") || "—",
          ])}
        />
      </article>
    </>
  );
}
