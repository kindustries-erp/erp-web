import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  StockWarehouseApi,
  StockWarehousePayload,
} from "../../domain/stockWarehouse";
import type { InventoryMovementsKeys } from "../inventoryMovementsKeys";

/** Lưu và xóa kho; thành công thì làm mới danh mục và báo toast */
export function useStockWarehouseMutations({
  api,
  keys,
  t,
  onDone,
}: {
  api: StockWarehouseApi;
  keys: InventoryMovementsKeys;
  t: (key: string, fallback?: string) => string;
  onDone: () => void;
}) {
  const client = useQueryClient();
  const toast = useV2ToastStore.getState().showToast;
  const done = (title: string) => async () => {
    await client.invalidateQueries({ queryKey: keys.all });
    toast({ variant: "success", title });
    onDone();
  };
  const fail = (title: string) => (error: unknown) =>
    toast({
      variant: "destructive",
      title,
      description: extractV2ApiError(error, title),
    });

  const save = useMutation({
    mutationFn: (input: {
      id: string | null;
      payload: StockWarehousePayload;
    }) =>
      input.id
        ? api.update(input.id, input.payload)
        : api.create(input.payload),
    onSuccess: done(t("v2.stockWarehouses.saveSuccess", "Đã lưu kho")),
    onError: fail(t("v2.stockWarehouses.saveError", "Không thể lưu kho")),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.remove(id),
    onSuccess: done(t("v2.stockWarehouses.deleteSuccess", "Đã xóa kho")),
    onError: fail(t("v2.stockWarehouses.deleteError", "Không thể xóa kho")),
  });
  return { save, remove };
}
