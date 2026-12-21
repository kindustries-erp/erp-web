import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  buildGarageInvoiceBalance,
  buildGarageInvoiceLinesPayload,
  createGarageInvoiceLinesState,
  createNewGarageInvoiceLineDraft,
  isBlankGarageCaseLine,
  isGarageInvoiceLinesDirty,
  validateGarageInvoiceLineDrafts,
  type GarageCaseDetail,
  type GarageCaseEntryLineDraft,
  type GarageInvoiceLinesDraftState,
} from "@/v2/core/cases-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { caseInvoiceLinesApi } from "../api/caseInvoiceLinesApi";
import { casesKeys } from "../api/queries/casesKeys";
import { invalidateCaseData } from "../api/queries/invalidateCaseData";

/** Việc đang chờ người dùng xác nhận. */
export type GarageInvoiceLinesConfirm =
  | { kind: "disable"; count: number }
  | { kind: "copy" }
  | { kind: "remove"; key: string; index: number };

const EMPTY: GarageInvoiceLinesDraftState = { drafts: [], sources: {} };
const STALE_TIME = 30_000;

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

/**
 * Dịch vụ xuất hóa đơn của phiếu đang mở: tải, sửa nháp, sao chép từ dịch vụ thực làm. Công tắc chế độ chỉ
 * đổi bản nháp; bấm Lưu mới gửi `PUT invoice-lines` kèm cờ và cả bộ dòng trong một lần.
 * Xóa dòng, ghi đè khi sao chép và tắt chế độ khi còn dòng đều hỏi lại.
 */
export function useGarageCaseInvoiceLines(record?: GarageCaseDetail) {
  const { t } = useV2Translation();
  const k = (key: string, fallback: string) =>
    t(`v2.garageCaseInvoiceLines.${key}`, fallback);
  const client = useQueryClient();
  const caseId = record?.id ?? "";
  const savedEnabled = Boolean(record?.separateInvoiceLines);
  const canEdit = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.UPDATE,
  });
  const [edit, setEdit] = React.useState<{
    caseId: string;
    state?: GarageInvoiceLinesDraftState;
    /** Giá trị công tắc chưa lưu; không có là theo phiếu. */
    enabled?: boolean;
  } | null>(null);
  const own = edit?.caseId === caseId ? edit : null;
  const enabled = own?.enabled ?? savedEnabled;
  const queryKey = casesKeys.detailResource(caseId, "invoice-lines");
  const query = useQuery({
    queryKey,
    queryFn: () => caseInvoiceLinesApi.list(caseId),
    enabled: enabled && Boolean(caseId),
    staleTime: STALE_TIME,
  });
  const saved = React.useMemo(
    () =>
      query.data ? createGarageInvoiceLinesState(query.data.items) : EMPTY,
    [query.data],
  );
  const current = own?.state ?? saved;
  // Cập nhật theo bản mới nhất: kết quả sao chép về sau khi đã đổi công tắc vẫn giữ công tắc.
  const patchEdit = (patch: {
    state?: GarageInvoiceLinesDraftState;
    enabled?: boolean;
  }) =>
    setEdit((prev) => ({
      ...(prev?.caseId === caseId ? prev : {}),
      ...patch,
      caseId,
    }));
  const setCurrent = (state: GarageInvoiceLinesDraftState) =>
    patchEdit({ state });
  const setEnabled = (next: boolean) =>
    patchEdit({ enabled: next === savedEnabled ? undefined : next });
  const seq = React.useRef(0);
  const [confirm, setConfirm] = React.useState<GarageInvoiceLinesConfirm>();
  const caseTotal =
    record?.totalAmountWithTax ?? record?.invoiceLinesSummary?.caseTotal ?? 0;
  const balance = buildGarageInvoiceBalance(current.drafts, caseTotal);
  const errors = validateGarageInvoiceLineDrafts(current.drafts);
  const toggled = enabled !== savedEnabled;
  const dirty =
    toggled || (enabled && isGarageInvoiceLinesDirty(current, saved));
  const fail = (error: unknown, fallback: string) =>
    toast(extractV2ApiError(error, fallback), "destructive");

  const save = useMutation({
    // Tắt chế độ: không gửi dòng, server giữ nguyên dòng đã lưu.
    mutationFn: () =>
      caseInvoiceLinesApi.replace(
        caseId,
        enabled ? buildGarageInvoiceLinesPayload(current) : [],
        toggled ? enabled : undefined,
      ),
    onSuccess: async (data) => {
      client.setQueryData(queryKey, data);
      setEdit(null);
      await invalidateCaseData(client);
      toast(
        !toggled
          ? k("toast.saved", "Đã lưu dịch vụ xuất hóa đơn")
          : enabled
            ? k("toast.enabled", "Đã bật xuất hóa đơn theo hạng mục riêng")
            : k("toast.disabled", "Đã tắt xuất hóa đơn theo hạng mục riêng"),
        "success",
      );
    },
    onError: (error) =>
      fail(error, k("toast.saveFailed", "Không lưu được dịch vụ xuất hóa đơn")),
  });

  const copy = useMutation({
    mutationFn: () => caseInvoiceLinesApi.draftFromActual(caseId),
    onSuccess: (data) => {
      if (!data.items.length) {
        toast(
          k(
            "toast.copyEmpty",
            "Phiếu chưa có dịch vụ thực làm đã lưu để sao chép",
          ),
          "destructive",
        );
        return;
      }
      seq.current += 1;
      setCurrent(
        createGarageInvoiceLinesState(data.items, `copy-${seq.current}`),
      );
      toast(
        k(
          "toast.copied",
          "Đã sao chép từ dịch vụ thực làm, kiểm tra rồi bấm Lưu",
        ),
        "success",
      );
    },
    onError: (error) =>
      fail(
        error,
        k("toast.copyFailed", "Không sao chép được dịch vụ thực làm"),
      ),
  });

  const hasLines = current.drafts.some(
    (draft) => !isBlankGarageCaseLine(draft),
  );
  const storedCount = Math.max(
    record?.invoiceLinesSummary?.lineCount ?? 0,
    saved.drafts.length,
  );

  const removeLine = (key: string) =>
    setCurrent({
      ...current,
      drafts: current.drafts.filter((draft) => draft.key !== key),
    });

  const confirmAction = () => {
    if (!confirm) return;
    setConfirm(undefined);
    if (confirm.kind === "disable") setEnabled(false);
    else if (confirm.kind === "copy") copy.mutate();
    else removeLine(confirm.key);
  };

  return {
    confirm,
    confirmAction,
    cancelConfirm: () => setConfirm(undefined),
    section: {
      enabled,
      canEdit,
      toggling: save.isPending,
      loading: enabled && query.isPending,
      drafts: current.drafts,
      balance,
      errors,
      dirty,
      saving: save.isPending,
      /** Chế độ bật mà lệch tổng hoặc có dòng sai: chưa lưu được. */
      saveBlocked: enabled && (!balance.matched || errors.length > 0),
      copying: copy.isPending,
      showTax: true,
      onToggle: (next: boolean) => {
        if (!next && savedEnabled && storedCount > 0)
          setConfirm({ kind: "disable", count: storedCount });
        else setEnabled(next);
        // Bật lần đầu (chưa có dòng nào): tự điền từ dịch vụ thực làm, vẫn chỉ lưu khi bấm Lưu.
        if (next && storedCount === 0 && !hasLines) copy.mutate();
      },
      onChange: (drafts: GarageCaseEntryLineDraft[]) =>
        setCurrent({ ...current, drafts }),
      onAdd: () => {
        seq.current += 1;
        setCurrent({
          ...current,
          drafts: [
            ...current.drafts,
            createNewGarageInvoiceLineDraft(seq.current),
          ],
        });
      },
      onRemoveLine: (key: string, index: number) => {
        const draft = current.drafts.find((row) => row.key === key);
        if (!draft || isBlankGarageCaseLine(draft)) removeLine(key);
        else setConfirm({ kind: "remove", key, index });
      },
      onCopyFromActual: () =>
        hasLines ? setConfirm({ kind: "copy" }) : copy.mutate(),
      onReset: () => setEdit(null),
      onSave: () => save.mutate(),
    },
  };
}

export type GarageCaseInvoiceLinesState = ReturnType<
  typeof useGarageCaseInvoiceLines
>;
