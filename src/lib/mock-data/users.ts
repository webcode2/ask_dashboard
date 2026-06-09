export type UserStatus = "Active" | "Paused";
export type JourneyStage =
  | "Believe 1"
  | "Believe 2"
  | "Believe 3"
  | "Trust 1"
  | "Trust 2"
  | "Trust 3"
  | "Reign 1"
  | "Reign 2"
  | "Reign 3";

export type JournalEntry = {
  id: string;
  date: string;
  title: string;
  body: string;
};

export type CrmUser = {
  id: string;
  name: string;
  phone: string;
  stage: JourneyStage;
  streak: number;
  status: UserStatus;
  nextSendAt: string;
  timezone: string;
  totalDeclarations: number;
  currentQuestWeek: number;
  joinedAt: string;
  journals: JournalEntry[];
};

export const crmUsers: CrmUser[] = [
  {
    id: "usr_1001",
    name: "Adaeze Nwosu",
    phone: "+234 803 447 9821",
    stage: "Believe 3",
    streak: 18,
    status: "Active",
    nextSendAt: "Today, 6:00 AM",
    timezone: "Africa/Lagos",
    totalDeclarations: 142,
    currentQuestWeek: 4,
    joinedAt: "May 2, 2026",
    journals: [
      {
        id: "jnl_001",
        date: "June 4, 2026",
        title: "Morning declaration",
        body: "I wrote down where I need courage today and prayed through the Believe prompt.",
      },
      {
        id: "jnl_002",
        date: "June 3, 2026",
        title: "Gratitude check",
        body: "Thankful for consistency. The daily reminder helped me return before work started.",
      },
      {
        id: "jnl_003",
        date: "June 1, 2026",
        title: "Quest reflection",
        body: "The quiz helped me remember the passage and connect it to the prayer theme.",
      },
    ],
  },
  {
    id: "usr_1002",
    name: "Samuel Hart",
    phone: "+1 312 555 0198",
    stage: "Trust 2",
    streak: 27,
    status: "Active",
    nextSendAt: "Today, 7:30 AM",
    timezone: "America/Chicago",
    totalDeclarations: 231,
    currentQuestWeek: 8,
    joinedAt: "April 18, 2026",
    journals: [
      {
        id: "jnl_004",
        date: "June 4, 2026",
        title: "Trust practice",
        body: "I listed the thing I keep trying to control and answered the reflection honestly.",
      },
      {
        id: "jnl_005",
        date: "June 2, 2026",
        title: "Evening pause",
        body: "Paused to read the assigned chapters and finished the daily declaration.",
      },
    ],
  },
  {
    id: "usr_1003",
    name: "Miriam Okafor",
    phone: "+234 701 228 7742",
    stage: "Reign 1",
    streak: 9,
    status: "Paused",
    nextSendAt: "Paused",
    timezone: "Africa/Lagos",
    totalDeclarations: 88,
    currentQuestWeek: 10,
    joinedAt: "May 20, 2026",
    journals: [
      {
        id: "jnl_006",
        date: "May 31, 2026",
        title: "Before pause",
        body: "I asked for steadiness and noted that mornings have been difficult this week.",
      },
      {
        id: "jnl_007",
        date: "May 28, 2026",
        title: "Leadership prompt",
        body: "The Reign prompt made me think about serving my team with patience.",
      },
    ],
  },
  {
    id: "usr_1004",
    name: "Daniel Mensah",
    phone: "+233 24 555 8031",
    stage: "Believe 2",
    streak: 6,
    status: "Active",
    nextSendAt: "Tomorrow, 5:45 AM",
    timezone: "Africa/Accra",
    totalDeclarations: 54,
    currentQuestWeek: 2,
    joinedAt: "May 27, 2026",
    journals: [
      {
        id: "jnl_008",
        date: "June 3, 2026",
        title: "First full week",
        body: "Completed a full week of prompts and wrote one sentence after the prayer.",
      },
    ],
  },
  {
    id: "usr_1005",
    name: "Chloe Bennett",
    phone: "+44 7700 900441",
    stage: "Trust 1",
    streak: 14,
    status: "Active",
    nextSendAt: "Today, 8:00 AM",
    timezone: "Europe/London",
    totalDeclarations: 119,
    currentQuestWeek: 6,
    joinedAt: "April 30, 2026",
    journals: [
      {
        id: "jnl_009",
        date: "June 4, 2026",
        title: "Quiet morning",
        body: "The reminder arrived right after breakfast and I used it before checking messages.",
      },
      {
        id: "jnl_010",
        date: "June 1, 2026",
        title: "Reading notes",
        body: "The reading chapters connected with the theme more than I expected.",
      },
    ],
  },
  {
    id: "usr_1006",
    name: "Noah Williams",
    phone: "+1 646 555 0120",
    stage: "Reign 3",
    streak: 42,
    status: "Active",
    nextSendAt: "Today, 6:15 AM",
    timezone: "America/New_York",
    totalDeclarations: 387,
    currentQuestWeek: 12,
    joinedAt: "March 11, 2026",
    journals: [
      {
        id: "jnl_011",
        date: "June 4, 2026",
        title: "Final quest week",
        body: "I reviewed the journey and wrote a commitment for the next month.",
      },
      {
        id: "jnl_012",
        date: "June 2, 2026",
        title: "Service reflection",
        body: "The prompt helped me choose one practical act of care today.",
      },
    ],
  },
  {
    id: "usr_1007",
    name: "Fatima Bello",
    phone: "+234 905 114 0192",
    stage: "Trust 3",
    streak: 3,
    status: "Paused",
    nextSendAt: "Paused",
    timezone: "Africa/Lagos",
    totalDeclarations: 73,
    currentQuestWeek: 9,
    joinedAt: "May 12, 2026",
    journals: [
      {
        id: "jnl_013",
        date: "May 30, 2026",
        title: "Paused notifications",
        body: "Paused for travel and wrote that I want to restart after the weekend.",
      },
    ],
  },
  {
    id: "usr_1008",
    name: "Joshua Kim",
    phone: "+82 10 5555 1172",
    stage: "Believe 1",
    streak: 2,
    status: "Active",
    nextSendAt: "Tomorrow, 6:00 AM",
    timezone: "Asia/Seoul",
    totalDeclarations: 12,
    currentQuestWeek: 1,
    joinedAt: "June 1, 2026",
    journals: [
      {
        id: "jnl_014",
        date: "June 4, 2026",
        title: "Getting started",
        body: "I answered the first prompt and saved the daily declaration.",
      },
    ],
  },
];
