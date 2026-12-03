import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  AiInvoiceApi,
  AiLinesApplyMode,
  AiNewItemDraft,
  AiReadLine,
  AiReadSource,
} from "../aiHub.type";
import {
  applyEnsuredItems,
  clearNewCodes,
  mergePreviewLines,
  omitKey,
  patchDraft,
  readSourcesInOrder,
  selectedNewItems,
  toEnsureInputs,
  toNewItemDrafts,
} from "./aiAttachmentLines.helper";

export interface UseAiAttachmentReaderOptions {
  api: AiInvoiceApi;
  /** Có quyền tạo mã hàng: chỉ khi đó mới hỏi tạo món mới */
  canCreateItems: boolean;
  /** Bảng của chứng từ đang có dòng: có thì hỏi thêm vào cuối hay thay toàn bộ */
  hasExistingLines: () => boolean;
  onApply: (lines: AiReadLine[], mode: AiLinesApplyMode) => void;
}

interface Pending {
  lines: AiReadLine[];
  mode: AiLinesApplyMode | null;
}

/** Đọc tệp bằng AI -> hỏi thêm/thay -> hỏi tạo món mới -> trả dòng cho chứng từ. Không lưu chứng từ. */
export function useAiAttachmentReader({
  api,
  canCreateItems,
  hasExistingLines,
  onApply,
}: UseAiAttachmentReaderOptions) {
  const { t } = useV2Translation();
  const [readingIds, setReadingIds] = React.useState<string[]>([]);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [notice, setNotice] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<Pending | null>(null);
  const [mergeOpen, setMergeOpen] = React.useState(false);
  const [drafts, setDrafts] = React.useState<AiNewItemDraft[] | null>(null);
  const [createError, setCreateError] = React.useState<string | null>(null);

  const preview = useMutation({
    mutationFn: (file: File) => api.previewInvoice(file),
  });
  const ensure = useMutation({
    mutationFn: (items: AiNewItemDraft[]) =>
      api.ensureItems!(toEnsureInputs(items)),
  });

  const reset = () => {
    setPending(null);
    setMergeOpen(false);
    setDrafts(null);
    setCreateError(null);
  };

  const finish = (lines: AiReadLine[], mode: AiLinesApplyMode) => {
    onApply(lines, mode);
    reset();
  };

  const proceed = (next: Pending) => {
    if (next.mode === null && hasExistingLines()) {
      setPending(next);
      setMergeOpen(true);
      return;
    }
    const mode = next.mode ?? "append";
    const askNew =
      canCreateItems &&
      Boolean(api.ensureItems) &&
      next.lines.some((line) => line.isNew);
    if (askNew) {
      setPending({ lines: next.lines, mode });
      setDrafts(toNewItemDrafts(next.lines));
      return;
    }
    finish(clearNewCodes(next.lines), mode);
  };

  const read = async (sources: AiReadSource[]) => {
    if (!sources.length || readingIds.length) return;
    setNotice(null);
    setReadingIds(sources.map((source) => source.id));
    const fallback = t(
      "v2.aiHub.attachment.readError",
      "Không đọc được tệp. Vui lòng thử lại.",
    );
    const previews = await readSourcesInOrder(sources, preview.mutateAsync, {
      onRead: (id) => setErrors((cur) => omitKey(cur, id)),
      onError: (id, err) =>
        setErrors((cur) => ({
          ...cur,
          [id]: extractV2ApiError(err, fallback),
        })),
      onSettled: (id) => setReadingIds((ids) => ids.filter((x) => x !== id)),
    });
    const lines = mergePreviewLines(previews);
    if (lines.length) proceed({ lines, mode: null });
    else if (previews.length)
      setNotice(
        t("v2.aiHub.attachment.noLines", "AI không tìm thấy dòng hàng."),
      );
  };

  const confirmNewItems = async () => {
    if (!pending || !drafts) return;
    const chosen = selectedNewItems(drafts);
    const mode = pending.mode ?? "append";
    if (!chosen.length) {
      finish(clearNewCodes(pending.lines), mode);
      return;
    }
    setCreateError(null);
    try {
      const ensured = await ensure.mutateAsync(chosen);
      finish(applyEnsuredItems(pending.lines, chosen, ensured), mode);
    } catch (err) {
      setCreateError(
        extractV2ApiError(
          err,
          t(
            "v2.aiHub.attachment.createItemsError",
            "Không tạo được mã hàng. Vui lòng thử lại.",
          ),
        ),
      );
    }
  };

  return {
    readingIds,
    isReading: readingIds.length > 0,
    errors,
    notice,
    read,
    merge: {
      open: mergeOpen,
      choose: (mode: AiLinesApplyMode) => {
        setMergeOpen(false);
        if (pending) proceed({ ...pending, mode });
      },
      cancel: reset,
    },
    newItems: {
      open: drafts !== null,
      drafts: drafts ?? [],
      creating: ensure.isPending,
      error: createError,
      update: (key: string, patch: Partial<AiNewItemDraft>) =>
        setDrafts((current) => patchDraft(current ?? [], key, patch)),
      confirm: () => void confirmNewItems(),
      skip: () => {
        if (pending)
          finish(clearNewCodes(pending.lines), pending.mode ?? "append");
      },
      cancel: reset,
    },
  };
}

export type AiAttachmentReaderState = ReturnType<typeof useAiAttachmentReader>;
