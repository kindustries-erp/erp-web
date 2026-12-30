import type * as React from "react";
import type { V2FloatingChatProps } from "@/v2/shared/components/organisms/v2-floating-chat";
import type { V2QuestionChatEntry } from "@/v2/shared/hooks/useV2QuestionChat";

export interface V2QuestionChatProps<TAnswer> extends Omit<
  V2FloatingChatProps,
  "children" | "footer" | "scrollKey"
> {
  /** Lượt hỏi đáp, lấy từ `useV2QuestionChat`. */
  entries: V2QuestionChatEntry<TAnswer>[];
  busy: boolean;
  onAsk: (question: string) => void;
  /** Thẻ trả lời riêng của từng nghiệp vụ. */
  renderAnswer: (
    answer: TAnswer,
    entry: V2QuestionChatEntry<TAnswer>,
  ) => React.ReactNode;
  greeting: string;
  placeholder: string;
  sendLabel: string;
  busyLabel: string;
}
