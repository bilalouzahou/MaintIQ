import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
} from "recharts";
import type { summarize } from "../../modules/dashboard/summary";
type History = ReturnType<typeof summarize>["history"];
const tooltip = (
  <Tooltip
    contentStyle={{
      background: "var(--panel)",
      border: "1px solid var(--line)",
      borderRadius: 8,
    }}
    itemStyle={{ color: "var(--ink)" }}
  />
);
export function Trend({
  data,
  metric,
  title,
  color,
  unit,
}: {
  data: History;
  metric: "orders" | "downtime" | "kWh" | "carbon";
  title: string;
  color: string;
  unit: string;
}) {
  const axes = (
    <>
      <CartesianGrid
        vertical={false}
        stroke="var(--line)"
        strokeDasharray="4 4"
      />
      <XAxis dataKey="month" axisLine={false} tickLine={false} dy={8} />
      <YAxis
        width={54}
        tickFormatter={(v) =>
          Intl.NumberFormat("en", { notation: "compact" }).format(v)
        }
        axisLine={false}
        tickLine={false}
      />
      {tooltip}
    </>
  );
  return (
    <article>
      <h2>
        {title}
        <small>{unit}</small>
      </h2>
      <ResponsiveContainer width="100%" height={224}>
        {metric === "orders" || metric === "downtime" ? (
          <BarChart data={data}>
            {axes}
            <Bar
              name={unit}
              dataKey={metric}
              fill={color}
              maxBarSize={32}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        ) : (
          <AreaChart data={data} margin={{ right: 16, top: 8 }}>
            <defs>
              <linearGradient id={metric} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor={color} stopOpacity=".24" />
                <stop offset="100%" stopColor={color} stopOpacity=".015" />
              </linearGradient>
            </defs>
            {axes}
            <Area
              type="monotone"
              name={unit}
              dataKey={metric}
              stroke={color}
              strokeWidth={2.5}
              fill={"url(#" + metric + ")"}
              dot={{
                r: 3,
                fill: color,
                stroke: "var(--panel)",
                strokeWidth: 1.5,
              }}
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </article>
  );
}
export function Distribution({
  title,
  labels,
  values,
  unit,
}: {
  title: string;
  labels: readonly string[];
  values: string[];
  unit: string;
}) {
  const colors =
    labels.length === 3
      ? ["#10b981", "#f5a524", "#ef5350"]
      : ["#10b981", "#eab308", "#f97316", "#ef4444"];
  const data = labels.map((name, i) => ({
    name,
    value: values.filter((v) => v === name).length,
    fill: colors[i],
  }));
  return (
    <article>
      <h2>{title}</h2>
      <div className="flex items-center justify-evenly gap-3 min-h-56 flex-wrap">
        <div className="relative">
          <PieChart width={176} height={188}>
            <Pie
              data={data.filter((r) => r.value)}
              innerRadius={63}
              outerRadius={86}
              dataKey="value"
              stroke="var(--panel)"
              strokeWidth={3}
              cornerRadius={4}
            />
            {tooltip}
          </PieChart>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <b className="text-[length:var(--indicator-size)] font-semibold">
              {values.length}
            </b>
            <small>{unit}</small>
          </div>
        </div>
        <div className="min-w-32">
          {data.map((row) => (
            <div key={row.name} className="flex items-center gap-2 py-2">
              <i
                className="size-2.5 rounded-full"
                style={{ background: row.fill }}
              />
              {row.name}
              <b className="ml-auto">{row.value}</b>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
