import { useId } from "react";
import type { Asset } from "../../models";

type EquipmentKind = Asset["category"] | "Lathe" | "Reservoir";
const angles = [0, 60, 120, 180, 240, 300];

function Rotor({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 30})`}>
      <circle r="31" fill="var(--canvas)" />
      <circle r="27" fill="none" stroke="var(--muted)" />
      <g className="rotor">
        {angles.map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M-3 -5 Q-16 -23 1 -25 L7 -20 Q1 -16 3 -5Z"
            fill="var(--muted)"
          />
        ))}
      </g>
      <circle r="6" fill="var(--orange)" />
      <circle r="2" />
    </g>
  );
}

function Machine({ kind }: { kind: EquipmentKind }) {
  switch (kind) {
    case "Pump":
      return (
        <>
          <path d="M65 78V35H141V21H79Q34 21 34 66V92H96Z" />
          <path d="M134 16h8v24h-8zM34 91h64l8 9H26z" />
          <Rotor x={68} y={59} r={34} />
          <path className="flow" d="M68 51Q74 28 93 28H130" />
        </>
      );
    case "Cooling":
      return (
        <>
          <path d="M12 26L27 15H166V87L152 98H12Z" />
          <path d="M12 26H152L166 15M152 26V98" fill="none" />
          {[47, 116].map((x) => (
            <Rotor key={x} x={x} y={62} r={29} />
          ))}
        </>
      );
    case "Ventilation":
      return (
        <>
          <path d="M46 98L58 71H122L134 98ZM45 14H135V94H45Z" />
          <Rotor x={90} y={54} r={38} />
        </>
      );
    case "Motor":
      return (
        <>
          <path d="M48 100L56 82H127L139 100ZM67 33V17H102V33M12 54H44V67H12Z" />
          <rect x="36" y="29" width="115" height="61" rx="17" />
          <path
            d="M54 29V90M130 29V90M62 37H124M62 45H124M62 53H124M62 61H124M62 69H124M62 77H124"
            fill="none"
          />
          <path d="M136 40V80" stroke="var(--orange)" strokeWidth="4" />
        </>
      );
    case "Compressor":
      return (
        <>
          <rect x="18" y="59" width="144" height="40" rx="20" />
          <path d="M45 59V24H92V59ZM50 31H86M50 38H86M50 45H86M93 40H151V65" />
          <Rotor x={116} y={39} r={21} />
          <circle cx="33" cy="42" r="9" />
          <path d="M33 51V60M33 42l4 -4" />
        </>
      );
    case "Heat exchanger":
      return (
        <>
          <path d="M19 24H162V32H19ZM19 86H162V94H19Z" />
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={37 + i * 8} y="19" width="6" height="79" rx="2" />
          ))}
          <path d="M14 38H37V50H14ZM143 66H166V78H143Z" />
          <path className="flow" d="M17 44H75V72H164" />
        </>
      );
    case "Reservoir":
      return (
        <>
          <path d="M38 26V85A52 14 0 0 0 142 85V26Z" />
          <ellipse cx="90" cy="26" rx="52" ry="14" />
          <path d="M44 62Q90 79 136 62V84Q90 103 44 84Z" fill="var(--air)" />
        </>
      );
    case "Lathe":
      return (
        <>
          <path d="M12 76H167V88H12ZM18 88H48V101H18ZM133 88H162V101H133ZM14 76V21H56V76ZM129 76V39H158V76ZM56 42H129V51H56Z" />
          <path d="M60 30H72V63H60ZM80 76V57H109V76ZM90 57V50H99V57Z" />
          <circle cx="34" cy="44" r="10" />
          <circle cx="95" cy="67" r="6" fill="var(--orange)" />
        </>
      );
    case "Rotating machinery":
      return (
        <>
          <path
            d="M45 31L127 17A31 31 0 0 1 134 79L53 96A33 33 0 0 1 45 31Z"
            fill="var(--canvas)"
          />
          <Rotor x={51} y={63} r={28} />
          <Rotor x={127} y={48} r={26} />
        </>
      );
  }
}

export function Equipment(props: { asset: Asset } | { context: "Reservoir" }) {
  const id = useId();
  const asset = "asset" in props ? props.asset : undefined;
  const kind =
    asset?.category === "Rotating machinery" && /\blathe\b/i.test(asset.name)
      ? "Lathe"
      : (asset?.category ?? "Reservoir");
  return (
    <svg
      className="equipment"
      data-running={asset?.status === "Operational"}
      role="img"
      aria-label={
        asset ? `${asset.id} · ${kind} · ${asset.status}` : "Reservoir"
      }
      width="200"
      height="144"
      viewBox="0 0 200 144"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="var(--panel)" />
          <stop offset=".32" stopColor="var(--line)" />
          <stop offset=".78" stopColor="var(--muted)" />
          <stop offset="1" stopColor="var(--line)" />
        </linearGradient>
      </defs>
      <g
        transform="matrix(.94 .17 0 .94 4 8)"
        stroke="var(--ink)"
        strokeWidth="1.2"
        strokeLinejoin="round"
        fill={`url(#${id})`}
      >
        <path
          d="M6 101L30 83H194L170 101V109H6ZM170 109L194 91V83M6 101H170"
          fill="var(--line)"
        />
        <path
          d="M13 105H39M137 105H163"
          stroke="var(--orange)"
          strokeWidth="3"
        />
        <defs>
          <g id={id + "-body"}>
            <Machine kind={kind} />
          </g>
        </defs>
        {[16, 12, 8, 4, 0].map((offset) => (
          <use
            key={offset}
            href={"#" + id + "-body"}
            x={offset}
            y={-offset * 0.65}
            stroke={offset ? "var(--muted)" : "var(--ink)"}
            strokeWidth={offset ? 4 : 1.3}
          />
        ))}
        {[19, 155].map((x) => (
          <g key={x}>
            <path d={`M${x} 98l5 -4h6l-5 4Z`} fill="var(--muted)" />
            <circle cx={x + 5} cy="96" r="1.5" />
          </g>
        ))}
      </g>
    </svg>
  );
}
