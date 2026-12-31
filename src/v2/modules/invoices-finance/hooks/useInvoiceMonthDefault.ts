import type { InvoiceDirection } from "@/v2/core/invoices";
import { useV2MonthDefaultFilter } from "@/v2/shared/hooks/useV2MonthDefaultFilter";
import {
  invoiceViewTabKey,
  type InvoiceViewKind,
} from "../domain/invoiceView.rule";

const BASE_QUERY = { pageSize: 20 };

/** Một bảng hóa đơn (theo chiều và cách xem) mở ra với Kỳ tháng này. */
export const useInvoiceMonthDefault = (
  direction: InvoiceDirection,
  view: InvoiceViewKind,
  /** Đổi thì bảng dựng lại (bộ lọc nhanh, mở từ biểu đồ) */
  groupKey = "",
) =>
  useV2MonthDefaultFilter({
    tabKey: invoiceViewTabKey(direction, view),
    groupKey,
    base: BASE_QUERY,
  });

export type InvoiceMonthDefault = ReturnType<typeof useInvoiceMonthDefault>;
