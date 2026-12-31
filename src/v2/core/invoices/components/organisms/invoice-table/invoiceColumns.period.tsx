import {
  V2TableDateCell,
  headerFilter,
  type V2Column,
} from "@/v2/shared/components";
import { V2_PERIOD_DATE_KEY } from "@/v2/shared/utils/v2MonthFilter";
import type { InvoiceTranslateFn } from "./invoiceShape.columns";

/** Cột Kỳ: lọc trọn một tháng theo ngày lập; ẩn sẵn vì trùng dữ liệu với cột ngày. */
export const invoicePeriodColumn = <T extends { invoiceDate?: string | null }>(
  t: InvoiceTranslateFn,
): V2Column<T> => ({
  key: V2_PERIOD_DATE_KEY,
  ...headerFilter.month(t("v2.invoices.columns.periodDate", "Kỳ")),
  size: 124,
  mobileSlot: "hidden",
  defaultHidden: true,
  cell: (row) => <V2TableDateCell date={row.invoiceDate} />,
});
