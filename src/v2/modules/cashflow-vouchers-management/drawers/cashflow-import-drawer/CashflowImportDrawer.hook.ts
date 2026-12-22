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
  importableCount,
  skipKeysOf,
} from "../../components/organisms/cashflow-import-preview";
import { resolveImportBranchId } from "./CashflowImportDrawer.helper";
import { useCashflowImportDraft } from "./useCashflowImportDraft";

export interface CashflowImportDrawerProps {
  open: boolean;
  sourceType: CashflowSourceType;
  /** Tài khoản/sổ quỹ đang lọc ở bảng, dùng làm giá trị mặc định. */
  defaultAccountId?: string | null;
  onClose: () => void;
}

/** Trạng thái drawer import: chọn tài khoản và tệp, kiểm tra (không ghi), import, kết quả, hoàn tác lô vừa nhập. */
export function useCashflowImportDrawer({
  open,
  sourceType,
  defaultAccountId = null,
  onClose,
}: CashflowImportDrawerProps) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { previewImport, importStatement, rollbackBatch } =
    useCashflowManagementMutations();
  const accounts = useCashflowAccountRowsQuery(sourceType, open);
  const [accountId, setAccount] = React.useState<string | null>(
    defaultAccountId,
  );
  const draft = useCashflowImportDraft();
  const { files, preview, included, clear, discardPreview } = draft;
  const [result, setResult] = React.useState<CashflowImportResult | null>(null);
  React.useEffect(() => {
    if (!open) return;
    clear();
    setAccount(defaultAccountId);
    setResult(null);
  }, [open, sourceType, defaultAccountId, clear]);

  const account = (accounts.data ?? []).find((a) => a.id === accountId);
  const canCheck = !!accountId && files.length > 0;
  const importCount = preview ? importableCount(preview, included) : 0;
  const canSubmit =
    canCheck &&
    !!preview &&
    preview.summary.errorCount === 0 &&
    importCount > 0;

  const setAccountId = (next: string | null) => {
    discardPreview();
    // Kết quả đang hiện là của tài khoản cũ.
    setResult(null);
    setAccount(next);
  };
  const fail = (error: unknown, key: string) =>
    showToast({
      title: extractV2ApiError(error, t(`v2.cashflowManagement.import.${key}`)),
      variant: "destructive",
    });

  const input = () => ({
    files,
    sourceType,
    bankAccountId: sourceType === "BANK" ? (accountId ?? undefined) : undefined,
    cashBookId: sourceType === "CASH" ? (accountId ?? undefined) : undefined,
    branchId: resolveImportBranchId(account),
  });

  const check = async () => {
    if (!canCheck) return;
    const isCurrent = draft.beginCheck();
    try {
      const checked = await previewImport.mutateAsync(input());
      if (isCurrent()) draft.setPreview(checked);
    } catch (error) {
      if (isCurrent()) fail(error, "checkError");
    }
  };

  const submit = async () => {
    if (!canSubmit || !preview) return;
    try {
      const done = await importStatement.mutateAsync({
        ...input(),
        skipKeys: skipKeysOf(preview.rows, included),
      });
      setResult(done);
      clear();
      if (done.filesStored === false) {
        showToast({
          title: t("v2.cashflowManagement.import.filesNotStored"),
          variant: "destructive",
        });
      }
    } catch (error) {
      // Dữ liệu có thể đã đổi từ lúc kiểm tra: buộc kiểm tra lại, giữ tệp.
      discardPreview();
      fail(error, "error");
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
      fail(error, "rollbackError");
    }
  };

  /** Lô vừa import bị hoàn tác ở tab Lịch sử: bỏ kết quả để không mời hoàn tác lần nữa. */
  const forgetBatch = (batchId: string) =>
    setResult((cur) => (cur?.importBatchId === batchId ? null : cur));

  return {
    t,
    accounts: accounts.data ?? [],
    loading: accounts.isFetching && !accounts.data,
    accountId,
    setAccountId,
    account,
    files,
    addFiles: draft.addFiles,
    removeFile: draft.removeFile,
    preview,
    included,
    toggleInclude: draft.toggleInclude,
    importCount,
    canCheck,
    check,
    checking: previewImport.isPending,
    canSubmit,
    submit,
    importing: importStatement.isPending,
    rolling: rollbackBatch.isPending,
    result,
    rollback,
    forgetBatch,
    dirty: files.length > 0,
  };
}
