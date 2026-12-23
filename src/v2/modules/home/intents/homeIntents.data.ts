import { accountingIntentsEn } from "./accounting.en.data";
import { accountingIntentsVi } from "./accounting.vi.data";
import type { HomeIntentContent } from "./homeIntent.type";

const vi = { ...accountingIntentsVi };

/** Bản tiếng Anh thiếu câu nào so với tiếng Việt thì lỗi biên dịch. */
const en: Record<keyof typeof vi, HomeIntentContent> = {
  ...accountingIntentsEn,
};

export type HomeIntentLanguage = "vi" | "en";

export const HOME_INTENT_CONTENT: Record<
  HomeIntentLanguage,
  Record<string, HomeIntentContent>
> = { vi, en };
