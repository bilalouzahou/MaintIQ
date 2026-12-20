import { ZodError } from "zod";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "../../components/ui/button";

export function value(n: number | null, u = "") {
  return n === null ? (
    "—"
  ) : (
    <span className="whitespace-nowrap" title={String(n)}>
      {n.toLocaleString("en", { maximumFractionDigits: 2 })}{" "}
      {u && <span className="unit">{u}</span>}
    </span>
  );
}
export function tag(id: string) {
  return <span className="asset-id">{id}</span>;
}
export function Grid({
  headers,
  rows,
}: {
  headers: string[];
  rows: ReactNode[][];
}) {
  return rows.length ? (
    <div className="overflow-auto">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p>No matching records.</p>
  );
}
export function Tabs({
  names,
  index,
  set,
}: {
  names: string[];
  index: number;
  set: (v: number) => void;
}) {
  return (
    <div className="tabs">
      {names.map((n, i) => (
        <button key={n} aria-pressed={i === index} onClick={() => set(i)}>
          {n}
        </button>
      ))}
    </div>
  );
}
type Choices = readonly (string | { id: string; name: string })[];
function options(items: Choices) {
  return items.map((i) =>
    typeof i === "string" ? (
      <option key={i} value={i}>
        {i}
      </option>
    ) : (
      <option key={i.id} value={i.id}>
        {i.name}
      </option>
    ),
  );
}
export function Filter({
  label,
  items,
  selected,
  set,
  all = true,
}: {
  label: string;
  items: Choices;
  selected: string;
  set: (s: string) => void;
  all?: boolean;
}) {
  return (
    <select
      aria-label={label}
      value={selected}
      onChange={(e) => set(e.target.value)}
    >
      {all && <option value="">All {label}</option>}
      {options(items)}
    </select>
  );
}
export function Field({
  name,
  label,
  initial,
  type = "text",
  items,
  optional = false,
  change,
  min,
  max,
  locked,
}: {
  name: string;
  label: string;
  initial?: string | number | null;
  type?: string;
  items?: Choices;
  optional?: boolean;
  change?: (s: string) => void;
  min?: number | string;
  max?: number | string;
  locked?: boolean;
}) {
  const props = { name, required: !optional, defaultValue: initial ?? "" };
  return (
    <label>
      {label}
      {items ? (
        <select {...props} onChange={(e) => change?.(e.target.value)}>
          {optional && <option value="">None</option>}
          {options(items)}
        </select>
      ) : (
        <input
          {...props}
          readOnly={locked}
          type={type}
          min={min ?? (type === "number" ? 0 : undefined)}
          max={max}
          step={type === "number" ? "any" : undefined}
        />
      )}
    </label>
  );
}
export type Read = (key: string) => string;
export function Editor({
  label,
  title,
  save,
  children,
  onOpen,
  action = "Save",
}: {
  label: string;
  title: string;
  save: (get: Read) => void;
  children: ReactNode;
  onOpen?: () => void;
  action?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, set] = useState("");
  const [open, show] = useState(false);
  return (
    <>
      <Button
        variant="outline"
        type="button"
        onClick={() => {
          set("");
          onOpen?.();
          show(true);
          ref.current?.showModal();
        }}
      >
        {label}
      </Button>
      <dialog ref={ref} aria-label={title} onClose={() => show(false)}>
        {open && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              try {
                save((k) => String(data.get(k) ?? "").trim());
                ref.current?.close();
              } catch (err) {
                set(
                  err instanceof ZodError
                    ? err.issues
                        .map((i) =>
                          [i.path.join("."), i.message]
                            .filter(Boolean)
                            .join(" · "),
                        )
                        .join(" / ")
                    : err instanceof Error
                      ? err.message
                      : "Invalid record",
                );
              }
            }}
          >
            <h2>{title}</h2>
            <div className="fields">{children}</div>
            {error && <p role="alert">{error}</p>}
            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => ref.current?.close()}
              >
                Cancel
              </Button>
              <Button variant="outline" type="submit">
                {action}
              </Button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
export function replace<T extends { id: string }>(rows: T[], row: T) {
  return rows.some((r) => r.id === row.id)
    ? rows.map((r) => (r.id === row.id ? row : r))
    : [...rows, row];
}
export const uid = (prefix: string) =>
  prefix + "-" + crypto.randomUUID().slice(0, 8);
