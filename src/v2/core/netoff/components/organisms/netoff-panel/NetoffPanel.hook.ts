import * as React from "react";
import {
  addNetoffDraftLine,
  summarizeNetoffDraft,
} from "../../../domain/rules/netoffDraft.rule";
import type {
  NetoffCandidate,
  NetoffDraftLine,
} from "../../../domain/types/netoff.types";
import type { NetoffPanelProps } from "./NetoffPanel.type";

/** Phiếu nháp cấn trừ và bước xác nhận trước khi gửi. */
export function useNetoffDraft({
  source,
  onAllocate,
}: Pick<NetoffPanelProps, "source" | "onAllocate">) {
  const [lines, setLines] = React.useState<NetoffDraftLine[]>([]);
  const [confirming, setConfirming] = React.useState(false);
  const summary = summarizeNetoffDraft(lines, source.remaining);

  return {
    lines,
    summary,
    confirming,
    setConfirming,
    add: (candidate: NetoffCandidate) =>
      setLines((prev) => addNetoffDraftLine(prev, candidate, source.remaining)),
    setAmount: (targetId: string, amount: number | null) =>
      setLines((prev) =>
        prev.map((l) => (l.targetId === targetId ? { ...l, amount } : l)),
      ),
    /** Thay cả phiếu nháp bằng đề xuất phân bổ. */
    fill: (next: NetoffDraftLine[]) => setLines(next),
    remove: (targetId: string) =>
      setLines((prev) => prev.filter((l) => l.targetId !== targetId)),
    submit: async () => {
      setConfirming(false);
      const done = await onAllocate(
        lines.map((l) => ({ targetId: l.targetId, amount: l.amount ?? 0 })),
      );
      if (done) setLines([]);
    },
  };
}
