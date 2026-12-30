import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";

export interface V2QuestionChatEntry<TAnswer> {
  id: number;
  /** Chữ hiện trong bong bóng. */
  question: string;
  /** Câu gửi đi; hỏi lại thì dùng câu này, không dùng chữ hiển thị. */
  query: string;
  /** Id bản ghi đã chọn từ danh sách, khi mã không đủ để phân biệt. */
  refId?: string;
  answer?: TAnswer;
  error?: string;
}

export interface UseV2QuestionChatOptions<TAnswer> {
  ask: (question: string, refId?: string) => Promise<TAnswer>;
  /** Câu báo lỗi khi server không trả thông báo riêng. */
  errorText: string;
}

type SentQuestion = Pick<
  V2QuestionChatEntry<unknown>,
  "id" | "query" | "refId"
>;

/** Chuỗi hỏi đáp của khung chat, giữ trong lúc trang còn mở. */
export function useV2QuestionChat<TAnswer>({
  ask: request,
  errorText,
}: UseV2QuestionChatOptions<TAnswer>) {
  const [entries, setEntries] = React.useState<V2QuestionChatEntry<TAnswer>[]>(
    [],
  );
  const nextId = React.useRef(0);

  /** Sửa một lượt hỏi đáp, vd. thay câu trả lời sau khi dữ liệu đã đổi. */
  const patch = React.useCallback(
    (id: number, change: Partial<V2QuestionChatEntry<TAnswer>>) =>
      setEntries((list) =>
        list.map((e) => (e.id === id ? { ...e, ...change } : e)),
      ),
    [],
  );

  const { mutate, isPending } = useMutation({
    mutationFn: ({ query, refId }: SentQuestion) =>
      refId ? request(query, refId) : request(query),
    onSuccess: (answer, { id }) => patch(id, { answer, error: undefined }),
    onError: (error, { id }) =>
      patch(id, { error: extractV2ApiError(error, errorText) }),
  });

  /** `label`: chữ hiện trong bong bóng khi khác câu gửi đi (chọn một mục từ danh sách). */
  const ask = React.useCallback(
    (query: string, label: string = query, refId?: string) => {
      const id = nextId.current++;
      setEntries((list) => [...list, { id, question: label, query, refId }]);
      mutate({ id, query, refId });
    },
    [mutate],
  );

  /** Hỏi lại đúng lượt đó sau khi dữ liệu đã đổi; giữ câu trả lời cũ trong lúc chờ. */
  const resend = React.useCallback(
    ({ id, query, refId }: SentQuestion) => mutate({ id, query, refId }),
    [mutate],
  );

  return { entries, ask, resend, patch, asking: isPending };
}
