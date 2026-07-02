"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  type ChartDatum,
  type PlatformGrowthDatum,
} from "@/types/dashboard";

const chartColors = {
  primary: "var(--primary)",
  accent: "var(--accent)",
  success: "var(--success)",
  info: "color-mix(in srgb, var(--accent) 55%, var(--success))",
  warning: "color-mix(in srgb, var(--accent) 70%, var(--primary))",
  border: "var(--border)",
  textSecondary: "var(--text-secondary)",
  surface: "var(--surface)",
};

const pieColors = [
  chartColors.success,
  chartColors.accent,
  chartColors.info,
  chartColors.warning,
  chartColors.primary,
];

export function pieColorForIndex(index: number): string {
  return pieColors[index % pieColors.length];
}

export function PlatformGrowthChart({
  data,
}: {
  data: PlatformGrowthDatum[];
}) {
  const hasMobile = data.some((datum) => Boolean(datum.mobile));
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 8, left: -18 }}>
        <CartesianGrid stroke={chartColors.border} vertical={false} />
        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fill: chartColors.textSecondary, fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: chartColors.textSecondary, fontSize: 12 }}
          allowDecimals={false}
        />
        <Tooltip
          cursor={{ fill: "rgba(196, 149, 106, 0.12)" }}
          contentStyle={{
            background: chartColors.surface,
            border: `1px solid ${chartColors.border}`,
            borderRadius: 8,
            color: chartColors.primary,
          }}
        />
        <Bar
          dataKey="ask"
          name="New sign-ups"
          fill={chartColors.accent}
          radius={[6, 6, 0, 0]}
        />
        {hasMobile ? (
          <Bar
            dataKey="mobile"
            name="Returning / mobile"
            fill={chartColors.success}
            radius={[6, 6, 0, 0]}
          />
        ) : null}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function UserSourceChart({ data }: { data: ChartDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={58}
          outerRadius={88}
          paddingAngle={4}
        >
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={pieColorForIndex(index)} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: chartColors.surface,
            border: `1px solid ${chartColors.border}`,
            borderRadius: 8,
            color: chartColors.primary,
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function JourneyDistributionChart({ data }: { data: ChartDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={52}
          outerRadius={86}
          paddingAngle={4}
        >
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={pieColorForIndex(index)} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: chartColors.surface,
            border: `1px solid ${chartColors.border}`,
            borderRadius: 8,
            color: chartColors.primary,
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
