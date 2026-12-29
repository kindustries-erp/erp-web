import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type {
  ReceiptInvoiceApi,
  ReceiptInvoiceTarget,
} from "../../domain/receiptInvoice";
import type { GoodsReceiptKeys } from "../goodsReceiptKeys";

interface Source {
  api: ReceiptInvoiceApi;
  keys: GoodsReceiptKeys;
}

/** Dòng phiếu nhập đang chờ hóa đơn; khóa nằm dưới `keys.all` nên lệnh ghi kho làm mới cùng lúc */
export function usePendingReceiptLinesQuery({
  api,
  keys,
  query,
  onError,
}: Source & { query: V2TableQuery; onError?: (error: unknown) => void }) {
  const result = useQuery({
    queryKey: [...keys.all, "pending-invoice-lines", query],
    queryFn: () => api.pending(query),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });
  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);
  return {
    items: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    summaries: result.data?.summaries,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}

/** Gợi ý khớp cho dòng đang mở; luôn tải mới vì người khác có thể vừa khớp */
export function useReceiptInvoiceCandidatesQuery({
  api,
  keys,
  target,
}: Source & { target: ReceiptInvoiceTarget | null }) {
  return useQuery({
    queryKey: [...keys.all, "receipt-invoice-candidates", target?.id],
    queryFn: () => api.candidates(target!),
    enabled: Boolean(target),
    staleTime: 0,
  });
}

/** Phiếu nhập đã khớp với dòng hóa đơn đang mở */
export function useInvoiceMatchedReceiptsQuery({
  api,
  keys,
  target,
}: Source & { target: ReceiptInvoiceTarget | null }) {
  const invoiceItemId = target?.id ?? null;
  return useQuery({
    queryKey: [...keys.all, "invoice-matched-receipts", invoiceItemId],
    queryFn: () => api.matchedReceipts(invoiceItemId!),
    enabled: Boolean(invoiceItemId),
    staleTime: 0,
  });
}

/** Hóa đơn chọn được cho một phiếu nhập, tìm theo số hóa đơn */
export function useReceiptInvoiceOptionsQuery({
  api,
  keys,
  receiptId,
  search,
}: Source & { receiptId: string | null; search: string }) {
  const prefix = [...keys.all, "receipt-invoice-options", receiptId];
  return useQuery({
    queryKey: [...prefix, search],
    queryFn: () => api.invoicesOfReceipt(receiptId!, search),
    enabled: Boolean(receiptId),
    // Giữ danh sách cũ khi đang gõ tìm, nhưng không mang sang phiếu khác
    placeholderData: (previous, query) =>
      query?.queryKey[prefix.length - 1] === receiptId ? previous : undefined,
    staleTime: 0,
  });
}

/** Các món của phiếu xếp sẵn với một hóa đơn; tải mới mỗi lần mở vì người khác có thể vừa khớp */
export function useReceiptInvoiceProposalQuery({
  api,
  keys,
  receiptId,
  invoiceId,
}: Source & { receiptId: string | null; invoiceId: string | null }) {
  return useQuery({
    queryKey: [...keys.all, "receipt-invoice-proposal", receiptId, invoiceId],
    queryFn: () => api.proposal(receiptId!, invoiceId!),
    enabled: Boolean(receiptId && invoiceId),
    staleTime: 0,
  });
}
