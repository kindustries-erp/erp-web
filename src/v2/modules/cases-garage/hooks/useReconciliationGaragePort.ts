import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { saveBlob } from "@/v2/core/export-jobs";
import type {
  ReconciliationChange,
  ReconciliationDiff,
  ReconciliationHistoryPort,
  ReconciliationPort,
} from "@/v2/core/reconciliation";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { reconciliationGarageApi as api } from "../api/reconciliationGarageApi";
import { casesKeys } from "../api/queries/casesKeys";
import { invalidateCaseData } from "../api/queries/invalidateCaseData";
import {
  toReconciliationBatchChange,
  toReconciliationChange,
  toReconciliationReview,
} from "../domain/caseReconciliation.rule";
import type {
  GarageReconApiChange,
  GarageReconApiDiff,
  GarageReconLinkTarget,
} from "../domain/caseReconciliation.type";
import "../reconciliationGarage.locale";

export const GARAGE_RECON_TEXT_SCOPE = "v2.reconciliationGarage";

export interface ReconciliationGarageScope {
  /** Có: đối chiếu riêng một phiếu dịch vụ (mở từ drawer/dòng bảng). */
  caseId?: string;
}

const mapAll = (
  changes: GarageReconApiChange[],
  targetLabel: (target: GarageReconLinkTarget) => string,
): ReconciliationChange[] =>
  changes.map((c) => toReconciliationChange(c, formatAmount, targetLabel));

/** Kết quả xem trước của API sang dạng của core. */
export const toGarageReconDiff = (
  diff: GarageReconApiDiff,
  targetLabel: (target: GarageReconLinkTarget) => string,
): ReconciliationDiff => ({
  ...diff,
  changes: mapAll(diff.changes, targetLabel),
  review: diff.review ? toReconciliationReview(diff.review) : undefined,
});

/** Garage chỉ đối soát trên web nên không có tải file và nạp file. */
export type GarageReconPort = ReconciliationHistoryPort &
  Pick<ReconciliationPort, "apply">;

/** Nối core đối chiếu với API đối chiếu thu chi phiếu dịch vụ (không theo chi nhánh). */
export function useReconciliationGaragePort({
  caseId,
}: ReconciliationGarageScope): GarageReconPort {
  const client = useQueryClient();
  const { t } = useV2Translation();
  return React.useMemo(() => {
    const label = (target: GarageReconLinkTarget) =>
      t(`${GARAGE_RECON_TEXT_SCOPE}.change.targets.${target}`);
    return {
      queryKey: [...casesKeys.all, "reconciliation", caseId ?? null],
      textScope: GARAGE_RECON_TEXT_SCOPE,
      apply: async (batchId, changeIds) =>
        (await api.apply(batchId, changeIds)).data,
      history: (page) => api.history(page, caseId),
      detail: async (batchId) => {
        const batch = await api.detail(batchId);
        return {
          ...batch,
          changes: batch.changes.map((c) =>
            toReconciliationBatchChange(
              c,
              batch.kind === "REVERT",
              formatAmount,
              label,
            ),
          ),
        };
      },
      compare: api.compare,
      downloadFile: async (batch) => {
        const blob = await api.downloadFile(batch.id);
        saveBlob(blob, batch.fileName ?? "doi-soat-pdv.xlsx");
      },
      downloadResult: async (batch) => {
        const { blob, fileName } = await api.downloadResult(batch.id);
        saveBlob(blob, fileName);
      },
      discard: async (batchId) => (await api.discard(batchId)).data,
      revert: async (batchId, dryRun) => {
        const { data: result } = await api.revert(batchId, dryRun);
        return {
          revertable: mapAll(result.revertable, label),
          skipped: mapAll(result.skipped, label),
        };
      },
      onDataChanged: () => void invalidateCaseData(client),
    } satisfies GarageReconPort;
  }, [client, caseId, t]);
}
