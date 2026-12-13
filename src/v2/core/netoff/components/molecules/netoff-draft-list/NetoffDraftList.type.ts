import type { NetoffDraftSummary } from "../../../domain/rules/netoffDraft.rule";
import type { NetoffDraftLine } from "../../../domain/types/netoff.types";

export interface NetoffDraftListProps {
  lines: NetoffDraftLine[];
  summary: NetoffDraftSummary;
  busy?: boolean;
  onAmountChange: (targetId: string, amount: number | null) => void;
  onRemove: (targetId: string) => void;
  onSubmit: () => void;
}
