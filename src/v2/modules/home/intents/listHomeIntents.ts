import type { HomeIntentStatus } from "./homeIntent.type";
import {
  HOME_INTENT_CONTENT,
  type HomeIntentLanguage,
} from "./homeIntents.data";
import { HOME_INTENT_DEFS } from "./homeIntents.def";

/** Một câu "Tôi muốn…" để đưa vào tìm kiếm toàn cục (Ctrl+K). */
export interface HomeIntentSearchEntry {
  /** Phân hệ có trang quy trình chứa câu này. */
  group: string;
  intentId: string;
  status: HomeIntentStatus;
  question: string;
  keywords: string[];
}

/** Các câu thuộc những phân hệ người xem vào được, theo ngôn ngữ đang dùng. */
export function listHomeIntents(
  groups: readonly string[],
  locale: HomeIntentLanguage,
): HomeIntentSearchEntry[] {
  const content = HOME_INTENT_CONTENT[locale];
  return HOME_INTENT_DEFS.flatMap((intent) => {
    const group = intent.groups.find((g) => groups.includes(g));
    const text = content[intent.id];
    if (!group || !text) return [];
    return [
      {
        group,
        intentId: intent.id,
        status: intent.status,
        question: text.question,
        keywords: text.keywords,
      },
    ];
  });
}
