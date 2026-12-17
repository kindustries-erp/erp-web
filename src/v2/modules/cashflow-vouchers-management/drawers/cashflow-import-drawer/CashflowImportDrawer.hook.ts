import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  CashflowImportResult,
  CashflowSourceType,
} from "../../api/dtos/cashflowManagement.dto";
import { useCashflowManagementMutations } from "../../api/mutations/useCashflowManagementMutations";
import { useCashflowAccountRowsQuery } from "../../api/queries/useCashflowManagementQueries";
import {
  hasImportTemplate,
  mergeImportFiles,
  resolveImportBranchId,
} from "./CashflowImportDrawer.helper";

export interface CashflowImportDrawerProps {
  open: boolean;
  sourceType: CashflowSourceType;
  /** Tài khoản/sổ quỹ đang lọc ở bảng, dùng làm giá trị mặc định. */
  defaultAccountId?: string | null;
  onClose: () => void;
}

/** Trạng thái drawer import: chọn tài khoản, tệp, gửi API, kết quả và hoàn tác lô. */
export function useCashflowImportDrawer({
  open,
  sourceType,
  defaultAccountId = null,
  onClose,
}: CashflowImportDrawerProps) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { importStatement, rollbackBatch } = useCashflowManagementMutations();
  const accounts = useCashflowAccountRowsQuery(sourceType, open);
  const [accountId, setAccountId] = React.useState<string | null>(
    defaultAccountId,
  );
  const [files, setFiles] = React.useState<File[]>([]);
  const [result, setResult] = React.useState<CashflowImportResult | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setAccountId(defaultAccountId);
    setFiles([]);
    setResult(null);
  }, [open, sourceType, defaultAccountId]);

  const account = (accounts.data ?? []).find((a) => a.id === accountId);
  const canSubmit = !!accountId && files.length > 0;

  const addFiles = React.useCallback(
    (accepted: File[]) => setFiles((cur) => mergeImportFiles(cur, accepted)),
    [],
  );
  const removeFile = React.useCallback(
    (index: number) => setFiles((cur) => cur.filter((_, i) => i !== index)),
    [],
  );

  const submit = async () => {
    if (!canSubmit || !accountId) return;
    try {
      const done = await importStatement.mutateAsync({
        files,
        sourceType,
        bankAccountId: sourceType === "BANK" ? accountId : undefined,
        cashBookId: sourceType === "CASH" ? accountId : undefined,
        branchId: resolveImportBranchId(account),
      });
      setResult(done);
      setFiles([]);
    } catch (error) {
      showToast({
        title: extractV2ApiError(
          error,
          t("v2.cashflowManagement.import.error"),
        ),
        variant: "destructive",
      });
    }
  };

  const rollback = async () => {
    if (!result?.importBatchId) return;
    try {
      const done = await rollbackBatch.mutateAsync(result.importBatchId);
      showToast({
        title: t("v2.cashflowManagement.import.rollbackDone", {
          count: done.rolledBackCount,
        }),
      });
      onClose();
    } catch (error) {
      showToast({
        title: extractV2ApiError(
          error,
          t("v2.cashflowManagement.import.rollbackError"),
        ),
        variant: "destructive",
      });
    }
  };

  return {
    t,
    accounts: accounts.data ?? [],
    loading: accounts.isFetching && !accounts.data,
    accountId,
    setAccountId,
    account,
    files,
    addFiles,
    removeFile,
    canSubmit,
    submit,
    importing: importStatement.isPending,
    rolling: rollbackBatch.isPending,
    result,
    rollback,
    showTemplate: hasImportTemplate(sourceType),
    dirty: files.length > 0,
  };
}
