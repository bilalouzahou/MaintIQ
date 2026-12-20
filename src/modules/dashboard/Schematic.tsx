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
function SymbolBody({ category }: { category: string }) {
  switch (category) {
    case "Pump":
      return (
        <>
          <path d="M-31 24H31L23 17H-23Z M0 -22H35V-10H16" />
          <circle r="22" />
          <circle r="15" />
          <circle r="4" fill="currentColor" />
          {[0, 90, 180, 270].map((a) => (
            <path
              key={a}
              transform={"rotate(" + a + ")"}
              d="M0 -4Q10 -6 8 -13"
              fill="none"
            />
          ))}
          <path d="M-26 -8V8 M-31 -8V8 M31 -26V-6" />
        </>
      );
    case "Heat exchanger":
      return (
        <>
          <rect x="-38" y="-25" width="76" height="50" rx="5" />
          <path d="M-31 0H-23L-15 -16L-5 16L5 -16L15 16L23 0H31" fill="none" />
          {[-31, 31].map((x) => (
            <path key={x} d={`M${x} -29v58`} />
          ))}
        </>
      );
    case "Cooling":
      return (
        <>
          <rect x="-47" y="-24" width="94" height="48" rx="3" />
          {[-22, 22].map((x) => (
            <g key={x} transform={"translate(" + x + " 0)"}>
              <circle r="17" />
              <circle r="3" />
              {[0, 90, 180, 270].map((a) => (
                <path
                  key={a}
                  transform={"rotate(" + a + ")"}
                  d="M0 -3Q-8 -13 4 -13L2 -3Z"
                />
              ))}
            </g>
          ))}
        </>
      );
    case "Motor":
      return (
        <>
          <path d="M-41 4H-57V-4H-41 M-30 21H30L36 26H-36Z M-12 -20V-27H12V-20" />
          <rect x="-40" y="-20" width="80" height="40" rx="9" />
          <path d="M-30 -20V20M28 -20V20" />
          {[-12, -6, 0, 6, 12].map((y) => (
            <path key={y} d={`M-24 ${y}h46`} />
          ))}
        </>
      );
    default:
      return (
        <>
          <path d="M-39 -25L39 -13V13L-39 25Z" />
          <path d="M-31 -21V21M-22 -19V19M-13 -17V17M-4 -16V16M5 -15V15M14 -14V14M23 -13V13M32 -12V12M-51 0H-39" />
        </>
      );
  }
}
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
          <g
            fill="none"
            stroke="var(--accent)"
            strokeWidth="3"
            strokeLinejoin="round"
          >
            <path d="M132 154H212V95H300 M212 154V211H300 M360 79H434V154H500 M360 195H434V154 M576 154H709 M803 154H839V27H85V100" />
            <path
              stroke="var(--air)"
              d="M38 332H111 M190 332H381 M457 332H596"
              strokeDasharray="9 4"
            />
          </g>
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
          <g className="tank">
            <path d="M38 108V197Q85 217 132 197V108Z" />
            <ellipse cx="85" cy="108" rx="47" ry="10" />
            <path
              fill="var(--water)"
              stroke="var(--accent)"
              d="M39 148Q50 141 62 148T85 148T108 148T131 148V196Q85 216 39 196Z"
            />
            <path d="M48 123h10m-10 12h6m-6 12h10m-10 12h6m-6 12h10m-10 12h6" />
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
            <text x="725" y="294">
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
                <g className="symbol">
                  <SymbolBody category={asset.category} />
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
        <span>Arrows show design direction</span>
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
