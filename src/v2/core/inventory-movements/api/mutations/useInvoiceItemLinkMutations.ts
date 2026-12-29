import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  InvoiceItemLinkApi,
  InvoiceItemLinkPayload,
} from "../../domain/invoiceStock";
import type { InventoryMovementsKeys } from "../inventoryMovementsKeys";

type Translate = (key: string, fallback?: string) => string;

export interface UseInvoiceItemLinkMutationsParams {
  api: InvoiceItemLinkApi;
  keys: InventoryMovementsKeys;
  t: Translate;
  /** Gọi sau khi ghép, bỏ qua hoặc đưa về chờ ghép thành công */
  onLinked?: () => void;
  onRescanned?: () => void;
  /** Khóa của sổ khác cũng đổi theo (kho thật, phiếu nhập được bù) */
  relatedKeys?: readonly (readonly unknown[])[];
}

/**
 * Lệnh ghi của việc ghép dòng hóa đơn: ghép tay / bỏ qua / đưa về chờ ghép, và quét lại theo khoảng ngày.
 * Thành công thì làm mới mọi khóa của sổ kho hóa đơn (dòng hóa đơn, tồn, thẻ kho).
 */
export function useInvoiceItemLinkMutations({
  api,
  keys,
  t,
  onLinked,
  onRescanned,
  relatedKeys = [],
}: UseInvoiceItemLinkMutationsParams) {
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all(
      [keys.all, ...relatedKeys].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
  const toast = useV2ToastStore.getState().showToast;
  const fail = (fallback: string) => (error: unknown) =>
    toast({
      variant: "destructive",
      title: fallback,
      description: extractV2ApiError(error, fallback),
    });

  const setLink = useMutation({
    mutationFn: (input: { id: string; payload: InvoiceItemLinkPayload }) =>
      api.setLink(input.id, input.payload),
    onSuccess: async () => {
      await refresh();
      toast({
        variant: "success",
        title: t(
          "v2.inventoryMovements.invoiceStock.link.saveSuccess",
          "Đã cập nhật dòng hóa đơn",
        ),
      });
      onLinked?.();
    },
    onError: fail(
      t(
        "v2.inventoryMovements.invoiceStock.link.saveError",
        "Không thể cập nhật dòng hóa đơn",
      ),
    ),
  });

  const rescan = useMutation({
    mutationFn: (range: { dateFrom: string; dateTo: string }) =>
      api.rescan(range),
    onSuccess: async (result) => {
      await refresh();
      toast({
        variant: "success",
        title: t(
          "v2.inventoryMovements.invoiceStock.rescan.success",
          "Đã quét lại hóa đơn",
        ),
        description: t(
          "v2.inventoryMovements.invoiceStock.rescan.result",
          "Hóa đơn: {{invoices}} · Tự ghép: {{matched}} · Ghi sổ: {{posted}} · Thiếu tồn: {{short}}",
        )
          .replace("{{invoices}}", String(result.invoices))
          .replace("{{matched}}", String(result.matched))
          .replace("{{posted}}", String(result.posted))
          .replace("{{short}}", String(result.short)),
      });
      onRescanned?.();
    },
    onError: fail(
      t(
        "v2.inventoryMovements.invoiceStock.rescan.error",
        "Không thể quét lại hóa đơn",
      ),
    ),
  });

  return { setLink, rescan };
}
