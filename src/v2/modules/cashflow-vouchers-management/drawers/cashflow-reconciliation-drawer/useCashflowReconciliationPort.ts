import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { saveBlob } from "@/v2/core/export-jobs";
import type { ReconciliationPort } from "@/v2/core/reconciliation";
import { cashflowReconciliationApi as api } from "../../api/cashflowReconciliationApi";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { invalidateCashflow } from "../../api/mutations/invalidateCashflow";
import { cashflowManagementKeys } from "../../api/queries/cashflowManagementKeys";

/** Nối cổng dữ liệu của core đối chiếu với API dòng tiền theo nguồn đang xem. */
export function useCashflowReconciliationPort(
  sourceType: CashflowSourceType,
): ReconciliationPort {
  const client = useQueryClient();
  return React.useMemo(
    () => ({
      queryKey: cashflowManagementKeys.reconciliation(sourceType),
      exportFile: async (input) => {
        const blob = await api.exportFile(sourceType, input);
        saveBlob(
          blob,
          `doi-chieu-${sourceType.toLowerCase()}-${input.dateFrom}_${input.dateTo}.xlsx`,
        );
      },
      preview: api.preview,
      apply: api.apply,
      history: (page) => api.history(sourceType, page),
      downloadFile: async (batch) => {
        saveBlob(await api.downloadFile(batch), batch.fileName!);
      },
      revert: api.revert,
      onDataChanged: () => invalidateCashflow(client),
    }),
    [client, sourceType],
  );
}
