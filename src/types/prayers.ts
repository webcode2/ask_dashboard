export type FirestoreTimestamp = {
  _seconds: number;
  _nanoseconds?: number;
};

export type PrayerTheme = {
  themeId: string;
  displayName: string;
  category: string;
  menuOrder: number;
  available: boolean;
  createdAt?: FirestoreTimestamp | string | null;
  updatedAt?: FirestoreTimestamp | string | null;
};

export type Prayer = {
  prayerId?: string;
  themeId?: string;
  title: string;
  prayerText: string;
  declarationText: string;
  declarationAudioUrl: string;
  verse: string;
  reference: string;
  reflectionQuestion: string;
  index: number;
  createdAt?: FirestoreTimestamp | string | null;
  updatedAt?: FirestoreTimestamp | string | null;
};

export type ThemeUpdatePayload = Partial<
  Pick<PrayerTheme, "displayName" | "category" | "menuOrder" | "available">
>;

export type ThemeCreatePayload = ThemeUpdatePayload & {
  displayName: string;
  category: string;
  menuOrder: number;
};

export type PrayerUpdatePayload = Partial<
  Pick<
    Prayer,
    | "title"
    | "prayerText"
    | "declarationText"
    | "declarationAudioUrl"
    | "verse"
    | "reference"
    | "reflectionQuestion"
    | "index"
  >
>;

export type PrayerCreatePayload = PrayerUpdatePayload & {
  title: string;
  index: number;
};

export const THEME_CATEGORIES = [
  "Daily Journey",
  "Life and Faith",
  "Health",
  "Finance",
  "Relationships",
  "Other",
] as const;
