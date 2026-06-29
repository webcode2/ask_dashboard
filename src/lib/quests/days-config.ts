export type DayField = {
  name: string;
  label: string;
  type?: "textarea";
};

export type DayConfig = {
  key: string;
  label: string;
  shortLabel: string;
  fields: DayField[];
};

export const QUEST_DAYS_CONFIG: DayConfig[] = [
  {
    key: "monday",
    label: "Monday",
    shortLabel: "Mon",
    fields: [
      { name: "readingPortion", label: "Reading Portion" },
      { name: "videoLink", label: "Video Link" },
      { name: "mondayEncouragement", label: "Monday Encouragement", type: "textarea" },
    ],
  },
  {
    key: "tuesday",
    label: "Tuesday",
    shortLabel: "Tue",
    fields: [
      { name: "tuesdaySummary", label: "Tuesday Summary", type: "textarea" },
      { name: "reflectionQuote", label: "Reflection Quote", type: "textarea" },
    ],
  },
  {
    key: "wednesday",
    label: "Wednesday",
    shortLabel: "Wed",
    fields: [
      { name: "readingPortion", label: "Reading Portion" },
      { name: "videoLink", label: "Video Link" },
      { name: "wednesdaySummary", label: "Wednesday Summary", type: "textarea" },
      { name: "estimatedTime", label: "Estimated Time" },
      { name: "signOff", label: "Sign Off" },
    ],
  },
  {
    key: "thursday",
    label: "Thursday",
    shortLabel: "Thu",
    fields: [
      { name: "readingPortion", label: "Reading Portion" },
      { name: "thursdaySummary", label: "Thursday Summary", type: "textarea" },
    ],
  },
  {
    key: "friday",
    label: "Friday",
    shortLabel: "Fri",
    fields: [
      { name: "readingPortion", label: "Reading Portion" },
      { name: "videoLink", label: "Video Link" },
      { name: "fridayEncouragement", label: "Friday Encouragement", type: "textarea" },
      { name: "weeklySummary", label: "Weekly Summary", type: "textarea" },
    ],
  },
  {
    key: "saturday",
    label: "Saturday",
    shortLabel: "Sat",
    fields: [
      { name: "quizGreeting", label: "Quiz Greeting" },
      { name: "quizLinks", label: "Quiz Links", type: "textarea" },
      { name: "saturdayEncouragement", label: "Saturday Encouragement", type: "textarea" },
    ],
  },
  {
    key: "sunday",
    label: "Sunday",
    shortLabel: "Sun",
    fields: [{ name: "sundaySummary", label: "Sunday Summary", type: "textarea" }],
  },
];

export function cleanDayPayload(
  payload: Record<string, string | undefined>,
): Record<string, string> {
  const cleaned: Record<string, string> = {};

  Object.entries(payload).forEach(([key, value]) => {
    if (typeof value === "string" && value.trim() !== "") {
      cleaned[key] = value.trim();
    }
  });

  return cleaned;
}
