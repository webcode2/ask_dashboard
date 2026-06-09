import {
  Activity,
  BotMessageSquare,
  CheckCircle2,
  FileText,
  PauseCircle,
  Smartphone,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";

export type DashboardMetricGroup = {
  category: string;
  icon: LucideIcon;
  tone: "primary" | "accent" | "success";
  stats: {
    label: string;
    value: string;
    delta?: string;
  }[];
};

export const groupedDashboardMetrics: DashboardMetricGroup[] = [
  {
    category: "Users & Audience",
    icon: Users,
    tone: "primary",
    stats: [
      { label: "Overall Users", value: "28,295", delta: "+4.3% growth" },
      { label: "ASK Bot Users", value: "18,420", delta: "+842 this month" },
      { label: "Mobile App Users", value: "9,875", delta: "+316 this month" },
    ],
  },
  {
    category: "Engagement & Retention",
    icon: Activity,
    tone: "success",
    stats: [
      { label: "Active Users", value: "22,740", delta: "80.3% of all users" },
      { label: "Paused ASK Users", value: "1,284", delta: "7.0% pause rate" },
      { label: "7-Day Retention", value: "68.4%", delta: "+3.1 pts" },
    ],
  },
  {
    category: "Daily Activity",
    icon: FileText,
    tone: "accent",
    stats: [
      { label: '"YES" Declarations', value: "2,316", delta: "+12.5% vs yesterday" },
      { label: "Journals Written", value: "1,049", delta: "658 from Mobile app" },
    ],
  },
];

export const platformGrowthData = [
  { month: "Jan", ask: 11240, mobile: 5140 },
  { month: "Feb", ask: 12480, mobile: 5880 },
  { month: "Mar", ask: 13920, mobile: 6710 },
  { month: "Apr", ask: 15160, mobile: 7485 },
  { month: "May", ask: 17035, mobile: 8890 },
  { month: "Jun", ask: 18420, mobile: 9875 },
];

export const userSourceData = [
  { name: "ASK Bot", value: 18420 },
  { name: "Mobile App", value: 9875 },
];

export const journeyDistributionData = [
  { name: "Believe", value: 10840 },
  { name: "Trust", value: 9280 },
  { name: "Reign", value: 8175 },
];

export const engagementStats = [
  { label: "Broadcast Open Rate", value: "74.8%" },
  { label: "Average Streak", value: "11 days" },
  { label: "Quest Completion", value: "61.2%" },
  { label: "Prayer Theme Starts", value: "4,907" },
];

export const recentActivities = [
  "128 new ASK bot sign-ups completed onboarding.",
  "Mobile app users submitted 658 journals today.",
  "Trust Stage users crossed 9,000 active participants.",
  "Broadcast reminder delivered to 17,901 active users.",
  "246 users resumed ASK messages after a pause.",
  "Week 4 quiz completion improved by 6.2%.",
];
