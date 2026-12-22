import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  invoiceAdjustmentMatchApi as api,
  type InvoiceMatchScope,
} from "../invoiceAdjustmentMatchApi";

/** Đều dưới `finance-invoices` để ghép, cấn trừ hay đồng bộ xong thì làm mới cùng lúc. */
const key = (name: string, ...parts: unknown[]) => [
  "finance-invoices",
  name,
  ...parts,
];

export const matchSuggestionsQueryKey = ({
  direction,
  taxCode = "",
}: InvoiceMatchScope) => key("match-suggestions", direction, taxCode);

/** Hóa đơn điều chỉnh chưa ghép, kèm hóa đơn gốc hệ thống gợi ý. */
export const useMatchSuggestionsQuery = (scope: InvoiceMatchScope) =>
  useQuery({
    queryKey: matchSuggestionsQueryKey(scope),
    queryFn: () => api.suggestions(scope),
  });

/** Hóa đơn gốc có thể chọn cho một hóa đơn điều chỉnh; `adjustingId` rỗng thì không tải. */
export const useMatchCandidatesQuery = (adjustingId: string, search: string) =>
  useQuery({
    queryKey: key("match-candidates", adjustingId, search),
    queryFn: () => api.candidates(adjustingId, search),
    enabled: Boolean(adjustingId),
    placeholderData: keepPreviousData,
  });

/** Dòng hàng sau điều chỉnh; chỉ tải khi hóa đơn có điều chỉnh đã ghép. */
export const useAdjustedLinesQuery = (invoiceId: string, enabled: boolean) =>
  useQuery({
    queryKey: key("adjusted-lines", invoiceId),
    queryFn: () => api.adjustedLines(invoiceId),
    enabled: enabled && Boolean(invoiceId),
    retry: false,
  });
