import { Equipment } from "../../components/visual/Equipment";
import { Path } from "../../components/visual/Instruments";
import { useState } from "react";
import { Minus, Plus, Scan, Waypoints } from "lucide-react";
import type { Asset } from "../../models";
import { useStore } from "../../store";

const stations: [string, number, number][] = [
  ["PMP-001", 325, 95],
  ["PMP-002", 325, 211],
  ["HEX-001", 538, 154],
  ["CHL-001", 756, 154],
  ["CMP-001", 151, 332],
  ["HEX-002", 419, 332],
  ["MTR-002", 725, 332],
];
export function Schematic({
  assets,
  selected,
  choose,
}: {
  assets: Asset[];
  selected: string;
  choose: (id: string) => void;
}) {
  const all = useStore((s) => s.data.assets);
  const [zoom, set] = useState(1);
  const runs = (id: string) =>
    all.some((a) => a.id === id && a.status === "Operational");
  const loop = runs("HEX-001") && runs("CHL-001");
  const primary = loop && runs("PMP-001"),
    secondary = loop && runs("PMP-002");
  const other = assets.filter((a) => !stations.some(([id]) => id === a.id));
  return (
    <article className="schematic">
      <h2>
        <Waypoints /> Cooling & utilities <small>System schematic</small>
        <button
          title="Zoom out"
          disabled={zoom <= 1}
          onClick={() => set(zoom - 0.25)}
        >
          <Minus />
        </button>
        <button title="Fit schematic" onClick={() => set(1)}>
          <Scan />
        </button>
        <button
          title="Zoom in"
          disabled={zoom >= 2}
          onClick={() => set(zoom + 0.25)}
        >
          <Plus />
        </button>
      </h2>
      <div className="drawing">
        <svg
          viewBox="0 0 880 400"
          style={{ width: zoom * 100 + "%" }}
          aria-label="Simplified cooling loop and compressed air utilities"
        >
          <Path
            running={primary || secondary}
            d="M118 154H212 M434 154H508 M572 154H713 M798 154H839V27H85V120"
          />
          <Path running={primary} d="M212 154V95H298 M345 79H434V154" />
          <Path running={secondary} d="M212 154V211H298 M345 195H434V154" />
          <Path
            energy
            running={runs("CMP-001") && runs("HEX-002")}
            d="M38 332H115 M186 332H387 M454 332H596"
          />
          {[
            [172, 154, 0],
            [266, 95, 0],
            [266, 211, 0],
            [398, 79, 0],
            [398, 195, 0],
            [641, 154, 0],
            [839, 90, -90],
            [646, 27, 180],
            [403, 27, 180],
            [167, 27, 180],
            [280, 332, 0],
            [550, 332, 0],
          ].map(([x, y, a]) => (
            <path
              key={x + "-" + y}
              transform={`translate(${x} ${y}) rotate(${a})`}
              fill={y === 332 ? "var(--air)" : "var(--accent)"}
              d="M-6 -6L7 0L-6 6Z"
            />
          ))}
          {[
            [212, 154],
            [434, 154],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={5} fill="var(--accent)" />
          ))}
          <g transform="translate(-10 80) scale(.95)">
            <Equipment context="Reservoir" />
          </g>
          <g className="annotations">
            <text x="85" y="230">
              Reservoir
            </text>
            <text x="530" y="52">
              Cooling return
            </text>
            <text x="642" y="138">
              Supply
            </text>
            <path d="M21 275H859" stroke="var(--line)" strokeDasharray="4 4" />
            <text x="292" y="316">
              Compressed air
            </text>
            <text x="725" y="288">
              Dryer fan drive
            </text>
          </g>
          {stations.map(([id, x, y]) => {
            const asset = all.find((a) => a.id === id);
            if (!asset) return null;
            const enabled = assets.includes(asset);
            return (
              <g
                key={id}
                transform={`translate(${x} ${y})`}
                data-state={asset.condition}
                className={
                  "machine " +
                  (!enabled ? "muted" : id === selected ? "selected" : "")
                }
                role={enabled ? "button" : "img"}
                aria-label={id + " " + asset.name + " · " + asset.condition}
                tabIndex={enabled ? 0 : undefined}
                onClick={() => enabled && choose(id)}
                onKeyDown={(e) => {
                  if (enabled && ["Enter", " "].includes(e.key)) {
                    e.preventDefault();
                    choose(id);
                  }
                }}
              >
                <title>
                  {asset.name} · {asset.status} · {asset.condition}
                </title>
                <rect
                  className="target"
                  x="-63"
                  y="-35"
                  width="126"
                  height="93"
                  rx="4"
                />
                <g transform="translate(-57 -44) scale(.57)">
                  <Equipment asset={asset} />
                </g>
                <circle cx="-39" cy="43" r="4.5" fill="currentColor" />
                <text x="9" y="48">
                  {id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="legend">
        {["Normal", "Watch", "Critical"].map((c) => (
          <span key={c} data-state={c}>
            <i />
            {c}
          </span>
        ))}
        <span>Arrows · design direction. Motion · simulated operation</span>
      </div>
      {other.length > 0 && (
        <details open={other.some((a) => a.id === selected) || undefined}>
          <summary>Other equipment in scope ({other.length})</summary>
          {other.map((a) => (
            <button
              className="tag"
              key={a.id}
              data-state={a.condition}
              aria-pressed={a.id === selected}
              onClick={() => choose(a.id)}
            >
              <i />
              {a.id}
            </button>
          ))}
        </details>
      )}
      <p className="note">
        Simplified synthetic system · No live SCADA connection or certified
        P&amp;ID
      </p>
    </article>
  );
}
