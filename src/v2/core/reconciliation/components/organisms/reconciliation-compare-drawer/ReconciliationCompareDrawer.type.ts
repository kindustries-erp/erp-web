import type {
  ReconciliationBatch,
  ReconciliationHistoryPort,
} from "../../../domain/types/reconciliation.types";

export interface ReconciliationComparePair {
  toId: string;
  /** `null`: máy chủ lấy lần ghi liền trước cùng phạm vi. */
  fromId: string | null;
}

export interface ReconciliationCompareDrawerProps {
  port: Pick<ReconciliationHistoryPort, "queryKey" | "compare">;
  /** Hai lần đang so; `null` là đóng. */
  pair: ReconciliationComparePair | null;
  /** Các lần đã ghi để đổi ngay trong drawer. */
  batches: ReconciliationBatch[];
  onPairChange: (pair: ReconciliationComparePair) => void;
  onClose: () => void;
}
