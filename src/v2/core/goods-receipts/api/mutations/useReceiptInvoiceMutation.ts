import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  ReceiptInvoiceApi,
  ReceiptInvoiceMatchInput,
} from "../../domain/receiptInvoice";
import type { ReceiptInvoiceDocumentInput } from "../../domain/receiptInvoiceDocument";
import type { GoodsReceiptKeys } from "../goodsReceiptKeys";

type Translate = (key: string, fallback?: string) => string;

/** Lệnh ghi hóa đơn của phiếu nhập */
export type ReceiptInvoiceCommand =
  | { type: "match"; items: ReceiptInvoiceMatchInput[] }
  | { type: "removeMatch"; matchId: string }
  | {
      type: "matchInvoice";
      receiptId: string;
      invoiceId: string;
      items: ReceiptInvoiceDocumentInput[];
    }
  | { type: "removeInvoice"; receiptId: string; invoiceId: string }
  | { type: "confirmNoInvoice"; lineIds: string[] }
  | { type: "revertNoInvoice"; lineIds: string[] };

const run = (api: ReceiptInvoiceApi, command: ReceiptInvoiceCommand) => {
  switch (command.type) {
    case "match":
      return api.match(command.items);
    case "removeMatch":
      return api.removeMatch(command.matchId);
    case "matchInvoice":
      return api.matchInvoice(
        command.receiptId,
        command.invoiceId,
        command.items,
      );
    case "removeInvoice":
      return api.removeInvoice(command.receiptId, command.invoiceId);
    case "confirmNoInvoice":
      return api.confirmNoInvoice(command.lineIds);
    case "revertNoInvoice":
      return api.revertNoInvoice(command.lineIds);
  }
};

/** Gửi một lệnh, xong thì làm mới phiếu nhập, tồn kho và các sổ liên quan */
export function useReceiptInvoiceMutation({
  api,
  keys,
  relatedKeys = [],
  t,
  onDone,
}: {
  api: ReceiptInvoiceApi;
  keys: GoodsReceiptKeys;
  relatedKeys?: readonly (readonly unknown[])[];
  t: Translate;
  onDone?: (command: ReceiptInvoiceCommand) => void;
}) {
  const queryClient = useQueryClient();
  const toast = useV2ToastStore.getState().showToast;
  return useMutation({
    mutationFn: (command: ReceiptInvoiceCommand) => run(api, command),
    onSuccess: async (_result, command) => {
      await Promise.all(
        [keys.all, ...relatedKeys].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
      toast({
        variant: "success",
        title: t(`v2.receiptInvoices.success.${command.type}`, "Đã cập nhật"),
      });
      onDone?.(command);
    },
    onError: (error: unknown) => {
      const title = t(
        "v2.receiptInvoices.error",
        "Không thể cập nhật hóa đơn của phiếu nhập",
      );
      toast({
        variant: "destructive",
        title,
        description: extractV2ApiError(error, title),
      });
    },
  });
}
