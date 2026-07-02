import type { ContentAuthor } from "@/types/content";

export interface QuestContent {
  weekNumber: number;
  status: 'draft' | 'published';
  levelTracker?: string;
  weeklyChapterSpan?: string;
  weekIntro?: string;
  introImageUrl: string;
  createdBy?: ContentAuthor | null;
  publishedBy?: ContentAuthor | null;
  days: {
    monday?: {
      readingPortion?: string;
      videoLink?: string;
      mondayEncouragement?: string;
    };
    tuesday?: {
      tuesdaySummary?: string;
      reflectionQuote?: string;
    };
    wednesday?: {
      readingPortion?: string;
      wednesdaySummary?: string;
      videoLink?: string;
      estimatedTime?: string;
      signOff?: string;
    };
    thursday?: {
      readingPortion?: string;
      thursdaySummary?: string;
    };
    friday?: {
      fridayEncouragement?: string;
      readingPortion?: string;
      videoLink?: string;
      weeklySummary?: string;
    };
    saturday?: {
      quizGreeting?: string;
      quizLinks?: string;
      saturdayEncouragement?: string;
    };
    sunday?: {
      sundaySummary?: string;
    };
  };
}
