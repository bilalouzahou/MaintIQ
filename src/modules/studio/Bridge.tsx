import { Link, useSearchParams, useLocation } from "react-router-dom";
import { useStore } from "../../store";
import { investigate } from "../../engineering/studio";
export function useScope(max: number) {
  const [q] = useSearchParams();
  const assets = useStore((s) => s.data.assets);
  const t = Number(q.get("tab"));
  return {
    id: assets.find((a) => a.id === q.get("asset"))?.id ?? "",
    tab: Number.isInteger(t) && t >= 0 && t <= max ? t : 0,
  };
}
export function Bridge({ id }: { id: string }) {
  const path = useLocation().pathname.slice(1);
  const { data: d, settings: s } = useStore();
  const a = d.assets.find((a) => a.id === id);
  if (!a) return null;
  const x = investigate(d, s, a);
  const to = "/studio?asset=" + encodeURIComponent(id);
  const primary = x.safety[0] ?? x.findings[0];
  return (
    <div className="studio-links text-[var(--accent)] flex flex-wrap gap-2 my-2">
      <Link to={to}>Investigate {id} ↗</Link>
      <Link to={to + "&tab=5&kind=" + (path === "assets" ? "asset" : path)}>
        Generate report ↗
      </Link>
      <Link to={to + "&tab=1"}>
        {x.findings.length} findings {primary && "· " + primary.title}{" "}
        {x.safety.length > 0 && "· Safety review required"}
      </Link>
      {d.investigations
        .filter((i) => i.assetId === id)
        .map((i) => (
          <Link key={i.id} to={to + "&file=" + encodeURIComponent(i.id)}>
            {i.title} · {i.proposals.map((p) => p.action).join(", ")}
          </Link>
        ))}
    </div>
  );
}
export function RecordLink({
  row,
  table,
}: {
  row: { id: string; assetId: string };
  table: import("../../engineering/studio").Source;
}) {
  if (!row.assetId) return row.id;
  const q = new URLSearchParams({
    asset: row.assetId,
    tab: "1",
    record: table + "/" + row.id,
  });
  return (
    <Link
      className="text-[var(--accent)]"
      title="Inspect evidence in Engineering Studio"
      to={"/studio?" + q}
    >
      {row.id} ↗
    </Link>
  );
}
