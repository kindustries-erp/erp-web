import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { saveBlob } from "@/v2/core/export-jobs";
import type {
  ReconciliationChange,
  ReconciliationPort,
} from "@/v2/core/reconciliation";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { caseReconciliationApi as api } from "../api/caseReconciliationApi";
import { casesKeys } from "../api/queries/casesKeys";
import { invalidateCaseData } from "../api/queries/invalidateCaseData";
import {
  toReconciliationChange,
  toReconciliationReview,
} from "../domain/caseReconciliation.rule";
import type {
  GarageReconApiChange,
  GarageReconLinkTarget,
} from "../domain/caseReconciliation.type";
import "../garageCaseReconciliation.locale";

export const GARAGE_RECON_TEXT_SCOPE = "v2.garageCaseReconciliation";

export interface GarageCaseReconciliationScope {
  /** Có: đối chiếu riêng một phiếu dịch vụ (mở từ drawer/dòng bảng). */
  caseId?: string;
}

const mapAll = (
  changes: GarageReconApiChange[],
  targetLabel: (target: GarageReconLinkTarget) => string,
): ReconciliationChange[] =>
  changes.map((c) => toReconciliationChange(c, formatAmount, targetLabel));

/** Nối core đối chiếu với API đối chiếu thu chi phiếu dịch vụ (không theo chi nhánh). */
export function useGarageCaseReconciliationPort({
  caseId,
}: GarageCaseReconciliationScope): ReconciliationPort {
  const client = useQueryClient();
  const { t } = useV2Translation();
  return React.useMemo(() => {
    const label = (target: GarageReconLinkTarget) =>
      t(`${GARAGE_RECON_TEXT_SCOPE}.change.targets.${target}`);
    return {
      queryKey: [...casesKeys.all, "reconciliation", caseId ?? null],
      textScope: GARAGE_RECON_TEXT_SCOPE,
      exportFile: async ({ dateFrom, dateTo }) => {
        const scope = caseId ? { caseId } : { dateFrom, dateTo };
        const { blob, fileName } = await api.exportFile(scope);
        saveBlob(blob, fileName);
      },
      preview: async (file) => {
        const diff = await api.preview(file);
        return {
          ...diff,
          changes: mapAll(diff.changes, label),
          review: diff.review ? toReconciliationReview(diff.review) : undefined,
        };
      },
      apply: (batchId, changeIds) => api.apply(batchId, changeIds),
      history: (page) => api.history(page, caseId),
      downloadFile: async (batch) => {
        const blob = await api.downloadFile(batch.id);
        saveBlob(blob, batch.fileName ?? "doi-chieu-pdv.xlsx");
      },
      downloadResult: async (batch) => {
        const { blob, fileName } = await api.downloadResult(batch.id);
        saveBlob(blob, fileName);
      },
      discard: (batchId) => api.discard(batchId),
      revert: async (batchId, dryRun) => {
        const result = await api.revert(batchId, dryRun);
        return {
          revertable: mapAll(result.revertable, label),
          skipped: mapAll(result.skipped, label),
        };
      },
      onDataChanged: () => void invalidateCaseData(client),
    } satisfies ReconciliationPort;
  }, [client, caseId, t]);
}
