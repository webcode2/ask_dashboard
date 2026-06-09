import {
  Bell,
  BotMessageSquare,
  Globe2,
  PauseCircle,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type NotificationTrack = {
  id: string;
  label: string;
  description: string;
  audience: string;
  reach: string;
  icon: LucideIcon;
};

export const notificationTracks: NotificationTrack[] = [
  {
    id: "bots",
    label: "1. Bots",
    description: "Publish to ASK bot users only.",
    audience: "ASK Bot Users",
    reach: "18,420",
    icon: BotMessageSquare,
  },
  {
    id: "apps",
    label: "2. Apps",
    description: "Publish to Mobile app users only.",
    audience: "Mobile App Users",
    reach: "9,875",
    icon: Smartphone,
  },
  {
    id: "both",
    label: "3. Both",
    description: "Publish the same notification to bots and apps.",
    audience: "All Bot + App Users",
    reach: "28,295",
    icon: Globe2,
  },
  {
    id: "paused-bots",
    label: "4. Paused Bots",
    description: "Reach ASK users who paused message delivery.",
    audience: "Paused ASK Users",
    reach: "1,284",
    icon: PauseCircle,
  },
  {
    id: "journey",
    label: "5. Journey Stage",
    description: "Target users by Believe, Trust, or Reign journey stage.",
    audience: "Selected Stage Users",
    reach: "8,175-10,840",
    icon: Sparkles,
  },
];

export const recentBroadcasts = [
  {
    title: "Morning prayer reminder",
    track: "Both",
    sentAt: "Today, 8:00 AM",
    status: "Delivered",
  },
  {
    title: "Quest week 4 check-in",
    track: "Apps",
    sentAt: "Yesterday, 6:15 PM",
    status: "Delivered",
  },
  {
    title: "Resume your devotional journey",
    track: "Paused Bots",
    sentAt: "May 31, 2026",
    status: "Queued",
  },
];

export const notificationTemplates = [
  {
    label: "Announcement",
    icon: Bell,
    message:
      "A new devotional update is available today. Open your journey and continue where you left off.",
  },
  {
    label: "Prayer Reminder",
    icon: BotMessageSquare,
    message:
      "Your daily prayer is ready. Take a quiet moment to read, reflect, and respond.",
  },
  {
    label: "Quest Prompt",
    icon: Sparkles,
    message:
      "Your next quest step is unlocked. Complete today's reflection to keep your streak alive.",
  },
];
