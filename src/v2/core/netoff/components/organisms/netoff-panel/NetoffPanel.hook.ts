import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { hasFlowErrors, type FlowResult } from "@/v2/shared/api/flowResult";
import {
  addNetoffDraftLine,
  summarizeNetoffDraft,
} from "../../../domain/rules/netoffDraft.rule";
import type {
  NetoffCandidate,
  NetoffDraftLine,
} from "../../../domain/types/netoff.types";
import type { NetoffLineInput } from "../../../domain/types/netoff.types";

export interface NetoffDraftInput {
  /** Số còn lại của dòng tiền; 0 khi chưa tải xong. */
  sourceRemaining: number;
  /** Đổi khóa (dòng tiền hoặc đối tượng khác) thì bỏ phiếu nháp cũ. */
  resetKey: string;
  /** Chạy thử lệnh trên server khi mở hộp xác nhận; không ghi gì. */
  onPreview: (lines: NetoffLineInput[]) => Promise<FlowResult<unknown>>;
  /** Trả false nếu server từ chối (giữ phiếu nháp để sửa). */
  onAllocate: (lines: NetoffLineInput[]) => Promise<boolean>;
}

/**
 * Phiếu nháp cấn trừ và bước xác nhận trước khi gửi. Người gọi giữ state để đặt nút cấn trừ ở
 * footer drawer và không mất phiếu nháp khi đổi tab.
 */
export function useNetoffDraft({
  sourceRemaining,
  resetKey,
  onPreview,
  onAllocate,
}: NetoffDraftInput) {
  const [state, setState] = React.useState<{
    key: string;
    lines: NetoffDraftLine[];
  }>({ key: resetKey, lines: [] });
  const [confirming, setConfirming] = React.useState(false);
  const lines = state.key === resetKey ? state.lines : [];
  const summary = summarizeNetoffDraft(lines, sourceRemaining);
  const payload: NetoffLineInput[] = lines.map((l) => ({
    targetId: l.targetId,
    amount: l.amount ?? 0,
  }));
  // Mỗi lần mở hộp xác nhận đều hỏi lại server: số dư có thể đã đổi do người khác.
  const preview = useQuery({
    queryKey: ["v2-netoff-preview", resetKey, payload],
    queryFn: () => onPreview(payload),
    enabled: confirming && summary.valid,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const review = {
    loading: preview.isFetching,
    error: preview.isFetching ? null : preview.error,
    balances: preview.data?.balances ?? [],
    issues: preview.data?.issues ?? [],
    /** Server đã chạy thử xong và không có lỗi chặn. */
    ready:
      preview.isSuccess &&
      !preview.isFetching &&
      !hasFlowErrors(preview.data.issues),
  };
  const setLines = (next: (prev: NetoffDraftLine[]) => NetoffDraftLine[]) =>
    setState((prev) => ({
      key: resetKey,
      lines: next(prev.key === resetKey ? prev.lines : []),
    }));

  return {
    lines,
    summary,
    confirming,
    setConfirming,
    /** Kết quả chạy thử của phiếu nháp, dùng trong hộp xác nhận. */
    review,
    add: (candidate: NetoffCandidate) =>
      setLines((prev) => addNetoffDraftLine(prev, candidate, sourceRemaining)),
    setAmount: (targetId: string, amount: number | null) =>
      setLines((prev) =>
        prev.map((l) => (l.targetId === targetId ? { ...l, amount } : l)),
      ),
    /** Thay cả phiếu nháp bằng đề xuất phân bổ. */
    fill: (next: NetoffDraftLine[]) => setLines(() => next),
    clear: () => setLines(() => []),
    remove: (targetId: string) =>
      setLines((prev) => prev.filter((l) => l.targetId !== targetId)),
    submit: async () => {
      setConfirming(false);
      const done = await onAllocate(payload);
      if (done) setLines(() => []);
    },
  };
}

export type NetoffDraft = ReturnType<typeof useNetoffDraft>;
