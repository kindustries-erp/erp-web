import { V2Text, headerFilter, type V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { InvoicePartnerItem } from "../../../domain/invoicePartnerInsights.types";
import { formatInvoiceLineNumber } from "../invoice-items-section/invoiceItems.rule";
import type { InvoiceTranslateFn } from "../invoice-table/invoiceShape.columns";
import { text } from "./invoicePartnerLines.cells";

const K = "v2.invoices.items";
const P = "v2.invoices.partnerLines";

/** Đơn giá bình quân là số chia nên thường lẻ dài: chỉ giữ 2 chữ số. */
const formatAveragePrice = (value: number | null): string =>
  value === null
    ? "—"
    : value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

type NumberKey =
  | "quantity"
  | "averageUnitPrice"
  | "preVatAmount"
  | "vatAmount"
  | "totalAmount"
  | "lineCount";

const numberColumn = (
  key: NumberKey,
  label: string,
  size: number,
  options: {
    tooltip?: string;
    summary?: "amount" | "qty";
    mobileSlot?: V2Column<InvoicePartnerItem>["mobileSlot"];
  } = {},
): V2Column<InvoicePartnerItem> => ({
  key,
  ...headerFilter.qty(label),
  tooltip: options.tooltip,
  size,
  align: TableColumnAlign.RIGHT,
  mobileSlot: options.mobileSlot ?? "hidden",
  cell: (row) => (
    <V2Text as="span" variant="body-sm" className="tabular-nums">
      {key === "averageUnitPrice"
        ? formatAveragePrice(row.averageUnitPrice)
        : formatInvoiceLineNumber(row[key])}
    </V2Text>
  ),
  summary: options.summary && {
    variant: options.summary,
    metricTitle: label,
    accessor: (row) => row[key] ?? 0,
  },
});

/** Cột bảng kê gom theo mặt hàng. Khóa cột trùng khóa lọc, sắp xếp và tổng của API. */
export const buildInvoicePartnerItemColumns = (
  t: InvoiceTranslateFn,
): V2Column<InvoicePartnerItem>[] => [
  {
    key: "itemCode",
    ...headerFilter(t(`${K}.itemCode`, "Mã hàng"), { showBlankOption: true }),
    size: 130,
    mobileSlot: "subtitle",
    cell: (row) => text(row.itemCode),
  },
  {
    key: "description",
    ...headerFilter(t(`${P}.itemName`, "Tên hàng"), { showBlankOption: true }),
    size: 300,
    mobileSlot: "title",
    cell: (row) => text(row.description),
  },
  {
    key: "unit",
    ...headerFilter(t(`${K}.unit`, "ĐVT"), { showBlankOption: true }),
    size: 80,
    mobileSlot: "hidden",
    cell: (row) => text(row.unit),
  },
  numberColumn("quantity", t(`${K}.quantity`, "SL"), 100, {
    tooltip: t(`${K}.quantityFull`, "Số lượng"),
    summary: "qty",
    mobileSlot: "meta",
  }),
  numberColumn("averageUnitPrice", t(`${P}.averagePrice`, "Đơn giá BQ"), 130, {
    tooltip: t(
      `${P}.averagePriceHint`,
      "Tổng (số lượng × đơn giá) ÷ tổng số lượng",
    ),
  }),
  numberColumn("preVatAmount", t(`${K}.preVatAmount`, "Trước GTGT"), 150, {
    summary: "amount",
  }),
  numberColumn("vatAmount", t(`${K}.vatAmount`, "Thuế GTGT"), 140, {
    summary: "amount",
  }),
  numberColumn("totalAmount", t(`${K}.amount`, "Thành tiền"), 130, {
    tooltip: t(`${K}.amountHint`, "Tiền trước GTGT + thuế GTGT"),
    summary: "amount",
    mobileSlot: "meta",
  }),
  numberColumn("lineCount", t(`${P}.lineCount`, "Số dòng"), 120, {
    tooltip: t(`${P}.lineCountHint`, "Số dòng hóa đơn được gom"),
    summary: "qty",
  }),
];
