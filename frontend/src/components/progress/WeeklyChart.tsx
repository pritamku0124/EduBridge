// Weekly XP bar chart (Recharts). A hidden text summary gives screen-reader
// users the same information as the picture.
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function WeeklyChart({ data }: { data: { day: string; xp: number }[] }) {
  const total = data.reduce((sum, d) => sum + d.xp, 0);
  return (
    <figure>
      <div className="h-56 w-full" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#475569", fontWeight: 700, fontSize: 13 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: "#475569", fontSize: 12 }} allowDecimals={false} />
            <Tooltip cursor={{ fill: "#f1fbe9" }} formatter={(v) => [`${v} XP`, "Earned"]} contentStyle={{ borderRadius: 12, fontWeight: 700 }} />
            <Bar dataKey="xp" fill="#58b52a" radius={[8, 8, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        XP earned this week: {data.map((d) => `${d.day} ${d.xp}`).join(", ")}. Total {total} XP.
      </figcaption>
    </figure>
  );
}
