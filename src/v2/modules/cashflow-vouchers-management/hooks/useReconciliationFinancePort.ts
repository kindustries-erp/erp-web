import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { saveBlob } from "@/v2/core/export-jobs";
import type {
  ReconciliationHistoryPort,
  ReconciliationPort,
} from "@/v2/core/reconciliation";
import {
  reconciliationFinanceApi as api,
  reconciliationResultFileName,
} from "../api/reconciliationFinanceApi";
import type { CashflowSourceType } from "../api/dtos/cashflowManagement.dto";
import { invalidateCashflow } from "../api/mutations/invalidateCashflow";
import { FINANCE_RECON_TEXT_SCOPE } from "../financeReconciliation.locale";
import { cashflowManagementKeys } from "../api/queries/cashflowManagementKeys";

/** Đối soát trên web; tải file chỉ còn cho lô Excel cũ. */
export type FinanceReconPort = ReconciliationHistoryPort &
  Pick<ReconciliationPort, "apply">;

/** Nối cổng dữ liệu của core đối chiếu với API dòng tiền theo nguồn đang xem. */
export function useReconciliationFinancePort(
  sourceType: CashflowSourceType,
): FinanceReconPort {
  const client = useQueryClient();
  return React.useMemo(
    () => ({
      textScope: FINANCE_RECON_TEXT_SCOPE,
      queryKey: cashflowManagementKeys.reconciliation(sourceType),
      apply: async (batchId, changeIds) =>
        (await api.apply(batchId, changeIds)).data,
      history: (page) => api.history(sourceType, page),
      detail: api.detail,
      compare: api.compare,
      downloadFile: async (batch) => {
        saveBlob(await api.downloadFile(batch), batch.fileName!);
      },
      downloadResult: async (batch) => {
        saveBlob(
          await api.downloadResult(batch),
          reconciliationResultFileName(batch.fileName),
        );
      },
      discard: async (batchId) => (await api.discard(batchId)).data,
      revert: async (batchId, dryRun) => {
        const { revertable, skipped } = (await api.revert(batchId, dryRun))
          .data;
        return { revertable, skipped };
      },
      onDataChanged: () => invalidateCashflow(client),
    }),
    [client, sourceType],
  );
}
