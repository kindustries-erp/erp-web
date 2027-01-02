import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  V2AlertBanner,
  V2Button,
  V2StandardDrawer,
  V2StandardTable,
} from "@/v2/shared/components";
import "../../../reconciliation.locale";
import {
  batchTime,
  canCompareBatch,
  historyStatusKey,
} from "../../../domain/rules/reconciliationHistory.rule";
import type {
  ReconciliationBatch,
  ReconciliationHistoryPort,
} from "../../../domain/types/reconciliation.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { buildBatchChangeColumns } from "./ReconciliationBatchDrawer.columns";

export interface ReconciliationBatchDrawerProps {
  port: Pick<ReconciliationHistoryPort, "queryKey" | "detail">;
  /** Lần ghi đang xem; `null` là đóng. */
  batch: ReconciliationBatch | null;
  onClose: () => void;
  /** So với lần ghi liền trước; không truyền thì ẩn nút. */
  onCompare?: (batch: ReconciliationBatch) => void;
}

/** Xem lại một lần ghi: từng dòng trước khi ghi, đã ghi, và dòng nào không được ghi. */
export const ReconciliationBatchDrawer: React.FC<
  ReconciliationBatchDrawerProps
> = ({ port, batch, onClose, onCompare }) => {
  const k = useReconciliationText();
  const detail = useQuery({
    queryKey: [...port.queryKey, "detail", batch?.id],
    queryFn: () => port.detail!(batch!.id),
    enabled: Boolean(batch && port.detail),
  });
  const kind = batch?.kind ?? "UPLOAD";
  const columns = React.useMemo(
    () => buildBatchChangeColumns(k, kind),
    [k, kind],
  );
  const subtitle = batch && [
    batch.dateFrom && `${batch.dateFrom} → ${batch.dateTo}`,
    batch.actorName,
    k(`history.statusLabels.${historyStatusKey(batch)}`),
  ];

  return (
    <V2StandardDrawer
      open={Boolean(batch)}
      onClose={onClose}
      mode="view"
      layout="1-column"
      size="lg"
      title={batch ? k("detail.title", { time: batchTime(batch) }) : ""}
      subtitle={subtitle && subtitle.filter(Boolean).join(" · ")}
    >
      {detail.isError ? (
        <V2AlertBanner>{k("detail.loadError")}</V2AlertBanner>
      ) : (
        <V2StandardTable
          tableId="reconciliation-batch-detail"
          mode="client"
          columns={columns}
          items={detail.data?.changes ?? []}
          loading={detail.isLoading}
          getRowKey={(row) => row.id}
          emptyLabel={k("detail.empty")}
          toolbarExtra={
            batch &&
            onCompare &&
            canCompareBatch(batch) && (
              <V2Button
                size="sm"
                variant="outline"
                onClick={() => onCompare(batch)}
              >
                {k("compare.previous")}
              </V2Button>
            )
          }
          toolbar={{ search: { placeholder: k("detail.search") } }}
        />
      )}
    </V2StandardDrawer>
  );
};
ReconciliationBatchDrawer.displayName = "ReconciliationBatchDrawer";
