import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { saveBlob } from "@/v2/core/export-jobs";
import type {
  ReconciliationChange,
  ReconciliationPort,
} from "@/v2/core/reconciliation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { caseReconciliationApi as api } from "../api/caseReconciliationApi";
import { casesKeys } from "../api/queries/casesKeys";
import { invalidateCaseData } from "../api/queries/invalidateCaseData";
import { toReconciliationChange } from "../domain/caseReconciliation.rule";
import type { GarageReconApiChange } from "../domain/caseReconciliation.type";
import "../garageCaseReconciliation.locale";

export const GARAGE_RECON_TEXT_SCOPE = "v2.garageCaseReconciliation";

export interface GarageCaseReconciliationScope {
  /** Có: đối chiếu riêng một phiếu dịch vụ (mở từ drawer/dòng bảng). */
  caseId?: string;
  /** Chi nhánh đang chọn; bỏ trống thì backend dùng phạm vi của người dùng. */
  branchId?: string;
}

const mapAll = (changes: GarageReconApiChange[]): ReconciliationChange[] =>
  changes.map((c) => toReconciliationChange(c, formatAmount));

/** Nối core đối chiếu với API đối chiếu thu chi phiếu dịch vụ. */
export function useGarageCaseReconciliationPort({
  caseId,
  branchId,
}: GarageCaseReconciliationScope): ReconciliationPort {
  const client = useQueryClient();
  return React.useMemo(
    () => ({
      queryKey: [
        ...casesKeys.all,
        "reconciliation",
        caseId ?? null,
        branchId ?? null,
      ],
      textScope: GARAGE_RECON_TEXT_SCOPE,
      exportFile: async ({ dateFrom, dateTo }) => {
        const scope = caseId ? { caseId } : { dateFrom, dateTo };
        const { blob, fileName } = await api.exportFile(scope, branchId);
        saveBlob(blob, fileName);
      },
      preview: async (file) => {
        const diff = await api.preview(file, branchId);
        return { ...diff, changes: mapAll(diff.changes) };
      },
      apply: (batchId, changeIds) => api.apply(batchId, changeIds, branchId),
      history: (page) => api.history(page, caseId, branchId),
      downloadFile: async (batch) => {
        const blob = await api.downloadFile(batch.id, branchId);
        saveBlob(blob, batch.fileName ?? "doi-chieu-pdv.xlsx");
      },
      revert: async (batchId, dryRun) => {
        const result = await api.revert(batchId, dryRun, branchId);
        return {
          revertable: mapAll(result.revertable),
          skipped: mapAll(result.skipped),
        };
      },
      onDataChanged: () => void invalidateCaseData(client),
    }),
    [client, caseId, branchId],
  );
}
