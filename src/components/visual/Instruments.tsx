import { useState, type ReactNode } from "react";
import type { Asset } from "../../models";
import { Equipment } from "./Equipment";

export function Condition({ asset }: { asset: Asset }) {
  return (
    <span className="condition" data-state={asset.condition}>
      {["Normal", "Watch", "Critical"].map((level, index) => (
        <i
          key={level}
          style={{
            height: 6 + index * 4,
            opacity:
              index <= ["Normal", "Watch", "Critical"].indexOf(asset.condition)
                ? 1
                : 0.2,
          }}
        />
      ))}
      {asset.condition}
    </span>
  );
}
export function Focus({
  asset,
  children,
}: {
  asset: Asset;
  children?: ReactNode;
}) {
  return (
    <div className="focus-stage technical-stage" key={asset.id}>
      <Equipment asset={asset} />
      <div>
        <Condition asset={asset} />
        <h3>{asset.name}</h3>
        <small>
          {asset.id} · {asset.status}
        </small>
        {children}
      </div>
    </div>
  );
}
export function Detail({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <details className="context">
      <summary>{title}</summary>
      {children}
    </details>
  );
}
export function Compare({
  before,
  after,
  unit = "",
  label = "Baseline → improved",
  maximum = 0,
}: {
  before: number;
  after: number;
  unit?: string;
  label?: string;
  maximum?: number;
}) {
  const peak = Math.max(maximum, Math.abs(before), Math.abs(after), 1e-9);
  return (
    <div className="compare">
      <small>{label}</small>
      {[before, after].map((n, i) => (
        <div key={i}>
          <span>
            <i style={{ width: (Math.abs(n) / peak) * 100 + "%" }} />
          </span>
          <b>
            {n.toLocaleString(undefined, { maximumFractionDigits: 2 })} {unit}
          </b>
        </div>
      ))}
    </div>
  );
}
export function Timeline({
  items,
  title,
}: {
  title: string;
  items: { date: string; label: string; detail: string }[];
}) {
  const [pick, set] = useState(0);
  const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date));
  const event = sorted[pick] ?? sorted[0];
  if (!event) return null;
  return (
    <section className="timeline">
      <h3>{title}</h3>
      <div>
        {sorted.map((e, i) => (
          <button
            key={i}
            title={e.detail}
            aria-pressed={e === event}
            onClick={() => set(i)}
          >
            <time>{e.date}</time>
            <span>{e.label}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {event.date} · {event.label} · {event.detail}
      </p>
    </section>
  );
}
export function Links({
  nodes,
  children,
}: {
  nodes: { name: string; detail: ReactNode }[];
  children: ReactNode;
}) {
  const [pick, set] = useState(0);
  return (
    <section className="links technical-stage">
      <div>{children}</div>
      <div className="nodes">
        {nodes.map((n, i) => (
          <button key={n.name} aria-pressed={pick === i} onClick={() => set(i)}>
            {n.name}
          </button>
        ))}
      </div>
      <div key={pick} className="evidence">
        {nodes[pick]?.detail}
      </div>
    </section>
  );
}
export function Path({
  d,
  running,
  energy = false,
}: {
  d: string;
  running: boolean;
  energy?: boolean;
}) {
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke="var(--line)" strokeWidth="8" />
      <path
        d={d}
        stroke={energy ? "var(--air)" : "var(--accent)"}
        strokeWidth="3"
        opacity={running ? 1 : 0.4}
      />
      {running && (
        <path
          d={d}
          className="current"
          stroke="var(--panel)"
          strokeWidth="2"
          strokeDasharray="6 20"
        />
      )}
    </g>
  );
}
