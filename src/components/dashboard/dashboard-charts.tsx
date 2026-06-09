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
  journeyDistributionData,
  platformGrowthData,
  userSourceData,
} from "@/lib/mock-data/dashboard";

const chartColors = {
  primary: "var(--primary)",
  accent: "var(--accent)",
  success: "var(--success)",
  border: "var(--border)",
  textSecondary: "var(--text-secondary)",
  surface: "var(--surface)",
};

const pieColors = [chartColors.primary, chartColors.accent, chartColors.success];

export function PlatformGrowthChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={platformGrowthData} margin={{ top: 10, right: 8, left: -18 }}>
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
          name="ASK Bot"
          fill={chartColors.success}
          radius={[6, 6, 0, 0]}
        />
        <Bar
          dataKey="mobile"
          name="Mobile App"
          fill={chartColors.accent}
          radius={[6, 6, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function UserSourceChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={userSourceData}
          dataKey="value"
          nameKey="name"
          innerRadius={58}
          outerRadius={88}
          paddingAngle={4}
        >
          {userSourceData.map((entry, index) => (
            <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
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

export function JourneyDistributionChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={journeyDistributionData}
          dataKey="value"
          nameKey="name"
          innerRadius={52}
          outerRadius={86}
          paddingAngle={4}
        >
          {journeyDistributionData.map((entry, index) => (
            <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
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
