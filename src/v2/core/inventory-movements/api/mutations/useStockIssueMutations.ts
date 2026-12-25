import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { StockIssueApi, StockIssuePayload } from "../../domain/stockIssue";
import type { InventoryMovementsKeys } from "../inventoryMovementsKeys";

type Translate = (key: string, fallback?: string) => string;

export interface UseStockIssueMutationsParams {
  api: StockIssueApi;
  keys: InventoryMovementsKeys;
  t: Translate;
  onSaved?: (id: string) => void;
  onRemoved?: () => void;
  /** Gọi sau mỗi lệnh ghi thành công, để nơi mở drawer làm mới dữ liệu của họ khác (phiếu dịch vụ) */
  onChanged?: () => void;
}

/**
 * Lệnh ghi của phiếu xuất kho: lưu nháp, ghi sổ (trừ tồn), hủy (hoàn tồn), xóa nháp.
 * Thành công thì làm mới mọi khóa của họ kho (danh sách, chi tiết, tồn kho) và báo toast.
 */
export function useStockIssueMutations({
  api,
  keys,
  t,
  onSaved,
  onRemoved,
  onChanged,
}: UseStockIssueMutationsParams) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.all });
  const toast = useV2ToastStore.getState().showToast;
  const fail = (fallback: string) => (error: unknown) =>
    toast({
      variant: "destructive",
      title: fallback,
      description: extractV2ApiError(error, fallback),
    });
  const done = async (title: string) => {
    await refresh();
    onChanged?.();
    toast({ variant: "success", title });
  };

  const save = useMutation({
    mutationFn: (input: { id: string | null; payload: StockIssuePayload }) =>
      input.id
        ? api.update(input.id, input.payload)
        : api.create(input.payload),
    onSuccess: async (saved) => {
      await done(
        t("v2.inventoryMovements.issue.saveSuccess", "Đã lưu phiếu xuất"),
      );
      onSaved?.(saved.id);
    },
    onError: fail(
      t("v2.inventoryMovements.issue.saveError", "Không thể lưu phiếu xuất"),
    ),
  });
  const post = useMutation({
    mutationFn: (id: string) => api.post(id),
    onSuccess: () =>
      done(
        t(
          "v2.inventoryMovements.issue.postSuccess",
          "Đã ghi sổ, tồn kho đã trừ",
        ),
      ),
    onError: fail(
      t("v2.inventoryMovements.issue.postError", "Không thể ghi sổ phiếu xuất"),
    ),
  });
  const cancel = useMutation({
    mutationFn: (input: { id: string; reason?: string }) =>
      api.cancel(input.id, input.reason),
    onSuccess: () =>
      done(
        t(
          "v2.inventoryMovements.issue.cancelSuccess",
          "Đã hủy phiếu, tồn kho đã hoàn",
        ),
      ),
    onError: fail(
      t("v2.inventoryMovements.issue.cancelError", "Không thể hủy phiếu xuất"),
    ),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.remove(id),
    onSuccess: async () => {
      await done(
        t("v2.inventoryMovements.issue.deleteSuccess", "Đã xóa phiếu nháp"),
      );
      onRemoved?.();
    },
    onError: fail(
      t("v2.inventoryMovements.issue.deleteError", "Không thể xóa phiếu xuất"),
    ),
  });
  const setWarehouse = useMutation({
    mutationFn: (input: { id: string; warehouseId: string | null }) =>
      api.setWarehouse!(input.id, input.warehouseId),
    onSuccess: () =>
      done(t("v2.stockWarehouses.changeSuccess", "Đã đổi kho xuất")),
    onError: fail(
      t("v2.stockWarehouses.changeError", "Không thể đổi kho xuất"),
    ),
  });
  return { save, post, cancel, remove, setWarehouse };
}
