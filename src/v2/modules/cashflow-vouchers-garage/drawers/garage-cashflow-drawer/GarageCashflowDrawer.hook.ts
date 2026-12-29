import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { sumCaseSplits } from "@/v2/core/cases-garage";
import {
  hasCashflowDuplicates,
  type CashflowDuplicateResult,
} from "@/v2/core/cashflow-vouchers";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { FlowIssue } from "@/v2/shared/api/flowResult";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  useGarageCashflowAllocationsQuery,
  useGarageCashflowDetailQuery,
  useGarageCashflowMutations,
  uploadGarageCashflowPendingFiles,
} from "../../api";
import {
  changedVoucherBalances,
  type GarageVoucherBalancesResult,
} from "../../components/garage-voucher-balances";
import { voucherSavedToast } from "../../components/garage-voucher-impact";
import { useGarageCashflowStatementField } from "../../components/garage-cashflow-statement-field";
import { findGarageCashflowDuplicates } from "./GarageCashflowDrawer.duplicates";
import { useGarageCashflowForm } from "./GarageCashflowDrawer.form.hook";
import { useGarageCashflowSectionNav } from "./GarageCashflowDrawer.nav.hook";
import {
  GarageCashflowDrawerMode as Mode,
  GarageCashflowDrawerTab,
  type GarageCashflowDrawerProps,
} from "./GarageCashflowDrawer.type";

/** Drawer phiếu: tải chi tiết + phân bổ, tab (khi xem), form + mục lục và lưu (tạo / sửa). */
export function useGarageCashflowDrawer({
  state,
  onClose,
}: GarageCashflowDrawerProps) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const mode = state?.mode ?? Mode.VIEW;
  const id = state?.recordId ?? null;
  const detail = useGarageCashflowDetailQuery(id);
  const allocations = useGarageCashflowAllocationsQuery(id);
  const record = id ? detail.data : undefined;
  const caseCode =
    record?.caseSplits?.[0]?.caseCode ??
    allocations.data?.find((a) => a.caseCode)?.caseCode ??
    null;
  const form = useGarageCashflowForm(
    record,
    mode === Mode.EDIT,
    caseCode,
    state?.voucherType,
    state?.expected,
    state?.preset,
  );
  const [tab, setTab] = React.useState(
    state?.initialTab ?? GarageCashflowDrawerTab.ALLOCATIONS,
  );
  const statement = state?.preset?.statement;
  const statementField = useGarageCashflowStatementField({
    draft: form.draft,
    items: form.splits.items,
    onDraftChange: form.setDraft,
    qr: form.qr,
    qrUntouched: !form.qrDirty,
    onQrChange: form.setQr,
    voucherId: mode === Mode.EDIT ? (id ?? undefined) : undefined,
    enabled: mode !== Mode.VIEW && !statement,
  });
  const { create, update } = useGarageCashflowMutations(statement?.create);
  const qc = useQueryClient();
  const [duplicates, setDuplicates] =
    React.useState<CashflowDuplicateResult | null>(null);
  const [checking, setChecking] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [showDiscardConfirm, setShowDiscardConfirm] = React.useState(false);
  const [underAllocConfirm, setUnderAllocConfirm] = React.useState<{
    total: number;
    allocated: number;
    remaining: number;
  } | null>(null);
  // Phiếu đã lưu và làm đổi công nợ: hiện số dư trước, đóng hộp số dư mới đóng drawer.
  const [savedBalances, setSavedBalances] =
    React.useState<GarageVoucherBalancesResult | null>(null);
  // Tệp chọn khi tạo phiếu: tải lên sau khi phiếu đã có id.
  const [pendingFiles, setPendingFiles] = React.useState<File[]>([]);
  const nav = useGarageCashflowSectionNav(t, form, id, pendingFiles.length);
  const dirty =
    mode !== Mode.VIEW &&
    (form.dirty || statementField.dirty || pendingFiles.length > 0);

  React.useEffect(() => {
    setTab(state?.initialTab ?? GarageCashflowDrawerTab.ALLOCATIONS);
    setPendingFiles([]);
  }, [id, mode, state?.initialTab]);

  const toast = (key: string, code: string, issues: FlowIssue[]) =>
    showToast(
      voucherSavedToast(
        t(`v2.garageCashflow.toast.${key}`, { code }),
        issues,
        key === "uploadFailed",
      ),
    );

  /** Lưu thật (sau kiểm lỗi, sau cảnh báo trùng). */
  const persist = async () => {
    try {
      const editing = mode === Mode.EDIT && record;
      const {
        data: saved,
        balances,
        issues,
      } = editing
        ? await update.mutateAsync({
            id: record.id,
            payload: { ...form.updatePayload(), ...statementField.payload },
          })
        : await create.mutateAsync({
            ...form.createPayload(),
            ...statementField.payload,
          });
      if (editing) {
        toast("updated", saved.voucherCode, issues);
      } else {
        const ok = await uploadGarageCashflowPendingFiles(
          saved.id,
          pendingFiles,
        );
        toast(ok ? "created" : "uploadFailed", saved.voucherCode, issues);
      }
      const changed = changedVoucherBalances(balances);
      if (changed.length)
        setSavedBalances({ voucherCode: saved.voucherCode, balances: changed });
      else onClose();
    } catch (error) {
      const message = extractV2ApiError(
        error,
        t("v2.garageCashflow.toast.saveError"),
      );
      setSubmitError(message);
      form.splits.reload();
      showToast({ title: message, variant: "destructive" });
    }
  };

  const proceedSave = async () => {
    setSubmitError(null);
    setChecking(true);
    const found = await findGarageCashflowDuplicates(
      qc,
      form.createPayload(),
      record?.id,
    );
    setChecking(false);
    if (found && hasCashflowDuplicates(found)) {
      setDuplicates(found);
      return;
    }
    await persist();
  };

  const save = async () => {
    if (!form.validate() || statementField.over) {
      nav.requestReveal(); // cuộn tới nhóm lỗi đầu tiên
      return;
    }
    // Phiếu lập từ sao kê không có ô Khác: phần chưa chia phải xác nhận.
    const totalAmount = Math.round(form.draft.amount ?? 0);
    const allocated = sumCaseSplits(form.splits.items);
    if (statement && allocated < totalAmount) {
      setUnderAllocConfirm({
        total: totalAmount,
        allocated,
        remaining: totalAmount - allocated,
      });
      return;
    }
    await proceedSave();
  };

  const confirmUnderAlloc = async () => {
    setUnderAllocConfirm(null);
    await proceedSave();
  };

  const saveAnyway = async () => {
    await persist();
    setDuplicates(null);
  };

  return {
    t,
    mode,
    record,
    caseCode,
    tab,
    setTab,
    form,
    /** Có khi phiếu thu được lập từ dòng sao kê. */
    statement,
    statementField,
    pendingFiles,
    addPendingFiles: (files: File[]) =>
      setPendingFiles((prev) => [...prev, ...files]),
    removePendingFile: (index: number) =>
      setPendingFiles((prev) => prev.filter((_, i) => i !== index)),
    nav,
    save,
    submitError,
    savedBalances,
    /** Có trang giữ drawer luôn mount, nên phải tự xóa số dư thì hộp mới đóng. */
    closeBalances: () => {
      setSavedBalances(null);
      onClose();
    },
    allocations,
    loading: !!id && detail.isLoading,
    loadError: !!id && detail.isError,
    saving: checking || create.isPending || update.isPending,
    duplicates,
    saveAnyway,
    closeDuplicates: () => setDuplicates(null),
    dirty,
    underAllocConfirm,
    confirmUnderAlloc,
    cancelUnderAlloc: () => setUnderAllocConfirm(null),
    showDiscardConfirm,
    /** Nút Đóng ở footer: đã sửa thì hỏi trước (nút X và Esc do drawer hỏi qua `confirmOnClose`). */
    requestClose: () => (dirty ? setShowDiscardConfirm(true) : onClose()),
    confirmDiscard: () => {
      setShowDiscardConfirm(false);
      onClose();
    },
    cancelDiscard: () => setShowDiscardConfirm(false),
  };
}

export type GarageCashflowDrawerController = ReturnType<
  typeof useGarageCashflowDrawer
>;
