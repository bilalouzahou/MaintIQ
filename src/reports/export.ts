import type { Cell, report } from "./report";
function quote(value: Cell) {
  const raw = String(value ?? "");
  const safe =
    typeof value === "string" && /^\s*[=+@-]|^[\t\r\n]/.test(raw)
      ? "'" + raw
      : raw;
  return '"' + safe.replaceAll('"', '""') + '"';
}
export function csv(doc: ReturnType<typeof report>, index: number) {
  const t = doc.sections[index];
  const rows = [
    [
      "Asset ID",
      "Observation window",
      "Review date",
      "Simulated table",
      "Basis",
      ...t.headers,
    ],
    ...t.rows.map((r) => [
      doc.asset,
      doc.period,
      doc.asOf,
      t.heading,
      t.note,
      ...r,
    ]),
  ];
  return (
    "\uFEFF" + rows.map((r) => r.map(quote).join(",")).join("\r\n") + "\r\n"
  );
}
export function download(name: string, body: string, type: string) {
  const url = URL.createObjectURL(
    new Blob([body], { type: type + ";charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name.replace(/[^a-zA-Z0-9_.-]/g, "_");
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
