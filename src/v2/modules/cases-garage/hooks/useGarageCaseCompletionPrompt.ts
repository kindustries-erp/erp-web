import * as React from "react";

import type { GarageCaseCompletionNoteModalProps } from "@/v2/core/cases-garage";

/** `null`: người dùng quay lại, không đổi trạng thái. `completionNote` không có: để trống, không lưu ghi chú. */
export type GarageCaseCompletionAnswer = {
  completionNote?: string | null;
} | null;

interface Pending {
  subject: string;
  initialNote?: string | null;
  resolve: (answer: GarageCaseCompletionAnswer) => void;
}

/**
 * Hỏi ghi chú sửa chữa trước khi chuyển phiếu sang Hoàn thành. `ask` trả Promise để nơi đổi trạng thái
 * chờ câu trả lời; nơi dùng render `GarageCaseCompletionNoteModal` với `modalProps`.
 */
export function useGarageCaseCompletionPrompt() {
  const [pending, setPending] = React.useState<Pending | null>(null);

  const ask = React.useCallback(
    (subject: string, initialNote?: string | null) =>
      new Promise<GarageCaseCompletionAnswer>((resolve) =>
        setPending({ subject, initialNote, resolve }),
      ),
    [],
  );

  const settle = (answer: GarageCaseCompletionAnswer) => {
    pending?.resolve(answer);
    setPending(null);
  };

  const modalProps: GarageCaseCompletionNoteModalProps = {
    open: Boolean(pending),
    subject: pending?.subject ?? "",
    initialNote: pending?.initialNote,
    onCancel: () => settle(null),
    onConfirm: (completionNote) =>
      settle(completionNote ? { completionNote } : {}),
  };

  return { ask, modalProps };
}
