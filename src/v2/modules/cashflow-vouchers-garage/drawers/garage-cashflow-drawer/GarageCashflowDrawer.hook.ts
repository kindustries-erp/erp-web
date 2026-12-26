import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { sumCaseSplits } from "@/v2/core/cases-garage";
import {
  hasCashflowDuplicates,
  type CashflowDuplicateResult,
} from "@/v2/core/cashflow-vouchers";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  garageCashflowApi,
  garageCashflowKeys,
  useGarageCashflowAllocationsQuery,
  useGarageCashflowDetailQuery,
  useGarageCashflowMutations,
  uploadGarageCashflowPendingFiles,
} from "../../api";
import {
  changedVoucherBalances,
  type GarageVoucherBalancesResult,
} from "../../components/garage-voucher-balances";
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
    state?.initialTab ?? GarageCashflowDrawerTab.DETAIL,
  );
  const statement = state?.preset?.statement;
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
  const dirty = mode !== Mode.VIEW && (form.dirty || pendingFiles.length > 0);

  React.useEffect(() => {
    setTab(GarageCashflowDrawerTab.DETAIL);
    setPendingFiles([]);
  }, [id, mode]);

  const toast = (key: string, code?: string, warn = false) =>
    showToast({
      title: t(`v2.garageCashflow.toast.${key}`, { code }),
      variant: warn ? "warning" : "success",
    });

  /** Lưu thật (sau kiểm lỗi, sau cảnh báo trùng). */
  const persist = async () => {
    try {
      const editing = mode === Mode.EDIT && record;
      const { data: saved, balances } = editing
        ? await update.mutateAsync({
            id: record.id,
            payload: form.updatePayload(),
          })
        : await create.mutateAsync(form.createPayload());
      if (editing) {
        toast("updated", saved.voucherCode);
      } else {
        const ok = await uploadGarageCashflowPendingFiles(
          saved.id,
          pendingFiles,
        );
        toast(ok ? "created" : "uploadFailed", saved.voucherCode, !ok);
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
      showToast({ title: message, variant: "destructive" });
    }
  };

  /** Hỏi API có phiếu trùng không; lỗi kiểm tra thì bỏ qua cảnh báo, không chặn lưu. */
  const findDuplicates = async () => {
    const body = form.createPayload();
    const query = {
      amount: body.amount,
      transDate: body.transDate,
      licensePlate: body.licensePlate,
      caseId: body.caseSplits?.[0]?.caseId ?? body.caseId,
      excludeId: record?.id,
    };
    try {
      return await qc.fetchQuery({
        queryKey: [...garageCashflowKeys.all, "duplicate-check", query],
        queryFn: () => garageCashflowApi.duplicateCheck(query),
        staleTime: 0,
      });
    } catch {
      return null;
    }
  };

  const proceedSave = async () => {
    setSubmitError(null);
    setChecking(true);
    const found = await findDuplicates();
    setChecking(false);
    if (found && hasCashflowDuplicates(found)) {
      setDuplicates(found);
      return;
    }
    await persist();
  };

  const save = async () => {
    if (!form.validate()) {
      nav.requestReveal(); // cuộn tới nhóm lỗi đầu tiên
      return;
    }
    const splits = form.splits.payload();
    const totalAmount = Math.round(form.draft.amount ?? 0);
    const allocated = sumCaseSplits(splits);
    if (splits.length > 0 && totalAmount > 0 && allocated < totalAmount) {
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
