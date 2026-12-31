import {
  V2Badge,
  V2Text,
  V2Tooltip,
  headerFilter,
  type V2Column,
} from "@/v2/shared/components";
import { V2TableDateCell } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import type {
  InvoiceBranchRef,
  InvoiceDirection,
  InvoicePartnerLine,
} from "../../../domain/invoice.types";
import type { InvoicePartnerItem } from "../../../domain/invoicePartnerInsights.types";
import { resolveInvoiceBranchLabels } from "../../../domain/invoiceLookup.rule";
import { InvoiceCopyCell } from "../../molecules/invoice-copy-cell";
import { InvoiceTaxStatusBadge } from "../../molecules/invoice-tax-status-badge";
import { getTaxStatusOptions } from "../invoice-table/invoiceColumns.helper";
import { invoicePeriodColumn } from "../invoice-table/invoiceColumns.period";
import type { InvoiceTranslateFn } from "../invoice-table/invoiceShape.columns";
import { buildInvoicePartnerItemColumns } from "./invoicePartnerItems.columns";
import { buildInvoicePartnerLineColumns } from "./invoicePartnerLines.columns";
import { text } from "./invoicePartnerLines.cells";

const ADJUSTMENT = 3;

/** Trang rộng hơn drawer: nới các cột bị cắt tiêu đề. */
const PAGE_SIZES: Record<string, number> = {
  invoiceDate: 124,
  unit: 100,
  averageUnitPrice: 150,
  preVatAmount: 150,
  vatRate: 140,
  vatAmount: 140,
  totalAmount: 150,
};
const widen = <T,>(columns: V2Column<T>[]): V2Column<T>[] =>
  columns.map((column) => ({
    ...column,
    size: PAGE_SIZES[column.key] ?? column.size,
  }));

export interface InvoicePageLineColumnsOptions {
  direction: InvoiceDirection;
  onOpenInvoice: (id: string) => void;
  branchOptions?: { value: string; label: string }[];
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>;
}

const partnerColumns = (
  t: InvoiceTranslateFn,
  direction: InvoiceDirection,
): V2Column<InvoicePartnerLine>[] => [
  {
    key: "partner",
    ...headerFilter(
      direction === "IN"
        ? t("v2.invoices.lineViews.seller", "Bên bán")
        : t("v2.invoices.lineViews.buyer", "Bên mua"),
      { showBlankOption: true },
    ),
    size: 240,
    mobileSlot: "meta",
    cell: (row) => (
      <InvoiceCopyCell
        value={row.partner}
        copyLabel={t("v2.invoices.columns.copyPartner", "Copy tên đối tác")}
      />
    ),
  },
  {
    key: "taxCode",
    ...headerFilter(t("v2.invoices.columns.taxCode", "MST"), {
      showBlankOption: true,
    }),
    size: 150,
    mobileSlot: "hidden",
    cell: (row) => (
      <InvoiceCopyCell
        value={row.taxCode}
        copyLabel={t("v2.invoices.columns.copyTaxCode", "Copy MST")}
        mono
      />
    ),
  },
];

/** Dòng hàng không có tổng hóa đơn nên HĐ điều chỉnh không phân tăng hay giảm được. */
const taxStatusCell = (t: InvoiceTranslateFn, row: InvoicePartnerLine) =>
  row.taxInvoiceStatus === ADJUSTMENT ? (
    <V2Badge variant="secondary">
      {t("v2.invoices.taxTabs.adjustment", "Điều chỉnh")}
    </V2Badge>
  ) : (
    <InvoiceTaxStatusBadge
      invoice={{
        taxInvoiceStatus: row.taxInvoiceStatus,
        taxTab: "new",
        total: 0,
      }}
    />
  );

const branchCell = (label: string) =>
  label ? (
    <V2Tooltip content={label}>
      <V2Text as="span" variant="body-sm" truncate>
        {label}
      </V2Text>
    </V2Tooltip>
  ) : (
    text(null)
  );

/** Bảng kê dòng hàng của mọi đối tác: cột của bảng trong drawer, thêm đối tác, trạng thái HĐ, chi nhánh. */
export const buildInvoicePageLineColumns = (
  t: InvoiceTranslateFn,
  {
    direction,
    onOpenInvoice,
    branchOptions = [],
    branchMap,
  }: InvoicePageLineColumnsOptions,
): V2Column<InvoicePartnerLine>[] => [
  invoicePeriodColumn(t),
  ...widen(buildInvoicePartnerLineColumns(t, onOpenInvoice)).flatMap(
    (column) =>
      column.key === "invoiceNo"
        ? [column, ...partnerColumns(t, direction)]
        : [column],
  ),
  {
    key: "taxInvoiceStatus",
    ...headerFilter.select(
      t("v2.invoices.columns.taxInvoiceStatus", "Trạng thái HĐ"),
      getTaxStatusOptions(t),
    ),
    size: 162,
    mobileSlot: "meta",
    cell: (row) => taxStatusCell(t, row),
  },
  {
    key: "branchIds",
    label: t("v2.invoices.columns.branchIds", "Chi nhánh"),
    size: 160,
    mobileSlot: "hidden",
    filter: {
      valueType: ColumnValueType.STATUS,
      filterOptions: branchOptions,
      showBlankOption: true,
    },
    cell: (row) =>
      branchCell(
        resolveInvoiceBranchLabels(
          { branchId: "", branchIds: row.branchIds, branches: row.branches },
          branchMap,
        ),
      ),
  },
];

/** Bảng theo mặt hàng của mọi đối tác: thêm ngày hóa đơn gần nhất để lọc theo kỳ. */
export const buildInvoicePageItemColumns = (
  t: InvoiceTranslateFn,
): V2Column<InvoicePartnerItem>[] => [
  invoicePeriodColumn(t),
  ...widen(buildInvoicePartnerItemColumns(t)),
  {
    key: "invoiceDate",
    ...headerFilter.date(
      t("v2.invoices.lineViews.lastInvoiceDate", "Ngày HĐ gần nhất"),
    ),
    tooltip: t(
      "v2.invoices.lineViews.lastInvoiceDateHint",
      "Lọc cột này thì mọi số trong bảng chỉ tính hóa đơn trong khoảng ngày đã chọn",
    ),
    size: 200,
    mobileSlot: "hidden",
    cell: (row) => <V2TableDateCell date={row.invoiceDate} />,
  },
];
