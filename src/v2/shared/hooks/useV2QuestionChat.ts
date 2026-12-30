import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";

export interface V2QuestionChatEntry<TAnswer> {
  id: number;
  question: string;
  answer?: TAnswer;
  error?: string;
}

export interface UseV2QuestionChatOptions<TAnswer> {
  ask: (question: string) => Promise<TAnswer>;
  /** Câu báo lỗi khi server không trả thông báo riêng. */
  errorText: string;
}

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
    mutationFn: ({ question }: { id: number; question: string }) =>
      request(question),
    onSuccess: (answer, { id }) => patch(id, { answer, error: undefined }),
    onError: (error, { id }) =>
      patch(id, { error: extractV2ApiError(error, errorText) }),
  });

  /** `label`: chữ hiện trong bong bóng khi khác câu gửi đi (chọn một mục từ danh sách). */
  const ask = React.useCallback(
    (question: string, label: string = question) => {
      const id = nextId.current++;
      setEntries((list) => [...list, { id, question: label }]);
      mutate({ id, question });
    },
    [mutate],
  );

  return { entries, ask, patch, asking: isPending };
}
