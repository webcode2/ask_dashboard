export type DashboardStat = {
  label: string;
  value: string;
  delta?: string;
};

export type DashboardMetricGroup = {
  category: string;
  stats: DashboardStat[];
};

export type ChartDatum = {
  name: string;
  value: number;
};

export type PlatformGrowthDatum = {
  month: string;
  ask: number;
  mobile: number;
};

export type DashboardStats = {
  metricGroups: DashboardMetricGroup[];
  platformGrowthData: PlatformGrowthDatum[];
  userSourceData: ChartDatum[];
  journeyDistribution: ChartDatum[];
  recentActivities: string[];
  totals: {
    totalUsers: number;
    activeUsers: number;
    pausedUsers: number;
    onboardingUsers: number;
    declarationsToday: number;
    journalsToday: number;
    questActiveUsers: number;
    averageStreak: number;
    newUsersLast7Days: number;
    newUsersThisMonth: number;
    activeRate: number;
    pauseRate: number;
  };
};
