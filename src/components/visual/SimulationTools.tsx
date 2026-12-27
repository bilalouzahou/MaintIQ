import { value } from "../../modules/workstation/Shared";
export function Parameter({
  label,
  unit,
  n,
  set,
  max,
  min = 0,
  hint,
  slider = false,
}: {
  label: string;
  unit: string;
  n: number;
  set: (n: number) => void;
  max: number;
  min?: number;
  hint?: string;
  slider?: boolean;
}) {
  const valid = Number.isFinite(n) && n >= min && n <= max;
  return (
    <div className="parameter" title={hint}>
      <span>
        {label} <span className="unit">{unit}</span>
      </span>
      {slider && (
        <input
          aria-label={label + " slider"}
          type="range"
          step="any"
          min={min}
          max={max}
          value={valid ? n : min}
          onChange={(e) => set(e.target.valueAsNumber)}
        />
      )}
      <input
        aria-label={label}
        type="number"
        required
        step="any"
        min={min}
        max={max}
        aria-invalid={!valid}
        value={Number.isFinite(n) ? n : ""}
        onChange={(e) => set(e.target.valueAsNumber)}
      />
      {!valid && (
        <small data-state="Critical">
          {min} – {max}
        </small>
      )}
    </div>
  );
}
export function Pair({
  label,
  unit,
  base,
  next,
}: {
  label: string;
  unit: string;
  base: number;
  next: number;
}) {
  const max = Math.max(base, next) || 1;
  return (
    <div className="paired">
      <div>{label}</div>
      {[base, next].map((v, i) => (
        <div key={i}>
          <span className="sr-only">{i ? "Scenario" : "Baseline"}</span>
          {value(v, unit)}
          <div className="rail">
            <div style={{ width: (100 * v) / max + "%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}
export function Legend() {
  return (
    <div className="paired">
      <small>Metric</small>
      <small>Baseline</small>
      <small>Scenario</small>
    </div>
  );
}
