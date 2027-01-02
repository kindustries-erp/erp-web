import * as React from "react";
import { V2FlowIssues } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../reconciliation.locale";
import { scopedReconciliationText } from "../../../domain/rules/reconciliationText.rule";
import type {
  ReconciliationBatch,
  ReconciliationHistoryPort,
} from "../../../domain/types/reconciliation.types";
import { useReconciliationFeedback } from "../../../hooks/useReconciliationFeedback";
import {
  toHistoryProps,
  useReconciliationHistory,
} from "../../../hooks/useReconciliationHistory";
import { ReconciliationTextScope } from "../../../hooks/useReconciliationText";
import { canCompareBatch } from "../../../domain/rules/reconciliationHistory.rule";
import { ReconciliationBatchDrawer } from "../reconciliation-batch-drawer";
import {
  ReconciliationCompareDrawer,
  type ReconciliationComparePair,
} from "../reconciliation-compare-drawer";
import { ReconciliationHistory } from "../reconciliation-history";

export interface ReconciliationHistoryPanelProps {
  port: ReconciliationHistoryPort;
  /** Quyền bỏ lô và hoàn tác. */
  canRevert: boolean;
}

/** Lịch sử ghi đứng riêng, cho nơi không còn đối soát bằng file. Chỉ dựng khi đang mở vì tự tải lịch sử. */
export const ReconciliationHistoryPanel: React.FC<
  ReconciliationHistoryPanelProps
> = ({ port, canRevert }) => {
  const { t } = useV2Translation();
  const feedback = useReconciliationFeedback(
    scopedReconciliationText(t, port.textScope),
  );
  const state = useReconciliationHistory(port, feedback);
  const [viewing, setViewing] = React.useState<ReconciliationBatch | null>(
    null,
  );
  const [pair, setPair] = React.useState<ReconciliationComparePair | null>(
    null,
  );
  const compare = (to: ReconciliationBatch, from: ReconciliationBatch | null) =>
    setPair({ toId: to.id, fromId: from?.id ?? null });
  return (
    <ReconciliationTextScope.Provider value={port.textScope}>
      <div className="flex min-w-0 flex-col gap-2">
        <V2FlowIssues issues={feedback.issues} />
        <ReconciliationHistory
          {...toHistoryProps(state, canRevert)}
          onView={port.detail && setViewing}
          onCompare={port.compare && compare}
        />
      </div>
      <ReconciliationBatchDrawer
        port={port}
        batch={viewing}
        onClose={() => setViewing(null)}
        onCompare={port.compare && ((batch) => compare(batch, null))}
      />
      <ReconciliationCompareDrawer
        port={port}
        pair={pair}
        batches={(state.history.data?.items ?? []).filter(canCompareBatch)}
        onPairChange={setPair}
        onClose={() => setPair(null)}
      />
    </ReconciliationTextScope.Provider>
  );
};
ReconciliationHistoryPanel.displayName = "ReconciliationHistoryPanel";
