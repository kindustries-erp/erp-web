import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  StockTransferApi,
  StockTransferPayload,
  StockTransferStep,
} from "../../domain/stockTransfer";
import type { InventoryMovementsKeys } from "../inventoryMovementsKeys";

const K = "v2.stockTransfers.toast";
const STEP_FALLBACK: Record<StockTransferStep, string> = {
  post: "Đã ghi sổ, hàng đã đổi kho",
  send: "Đã gửi hàng, chờ chi nhánh nhận xác nhận",
  receive: "Đã nhận hàng",
};

export interface UseStockTransferMutationsParams {
  api: StockTransferApi;
  keys: InventoryMovementsKeys;
  t: (key: string, fallback?: string) => string;
  onSaved: (id: string) => void;
  onRemoved: () => void;
}

/** Lệnh ghi của phiếu điều chuyển: lưu nháp, bước kế tiếp (ghi sổ, gửi, nhận), hủy, xóa nháp */
export function useStockTransferMutations({
  api,
  keys,
  t,
  onSaved,
  onRemoved,
}: UseStockTransferMutationsParams) {
  const client = useQueryClient();
  const toast = useV2ToastStore.getState().showToast;
  const done = async (title: string) => {
    await client.invalidateQueries({ queryKey: keys.all });
    toast({ variant: "success", title });
  };
  const onError = (error: unknown) => {
    const title = t(`${K}.error`, "Không thực hiện được với phiếu điều chuyển");
    toast({
      variant: "destructive",
      title,
      description: extractV2ApiError(error, title),
    });
  };

  const save = useMutation({
    mutationFn: (input: {
      id: string | null;
      payload: StockTransferPayload;
    }) =>
      input.id
        ? api.update(input.id, input.payload)
        : api.create(input.payload),
    onSuccess: async (saved) => {
      await done(t(`${K}.save`, "Đã lưu phiếu điều chuyển"));
      onSaved(saved.id);
    },
    onError,
  });
  const advance = useMutation({
    mutationFn: (input: { id: string; step: StockTransferStep }) =>
      input.step === "send" ? api.send(input.id) : api.post(input.id),
    onSuccess: (_saved, { step }) =>
      done(t(`${K}.${step}`, STEP_FALLBACK[step])),
    onError,
  });
  const cancel = useMutation({
    mutationFn: (input: { id: string; reason?: string }) =>
      api.cancel(input.id, input.reason),
    onSuccess: () => done(t(`${K}.cancel`, "Đã hủy phiếu, hàng đã về kho gửi")),
    onError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.remove(id),
    onSuccess: async () => {
      await done(t(`${K}.delete`, "Đã xóa phiếu nháp"));
      onRemoved();
    },
    onError,
  });
  return { save, advance, cancel, remove };
}
