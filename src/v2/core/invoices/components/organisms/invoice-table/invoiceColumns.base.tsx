import {
  V2TableDateCell,
  V2Text,
  V2Tooltip,
  headerFilter,
  type V2Column,
} from "@/v2/shared/components";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import { describeSuggestedAccounting } from "@/v2/core/posting-rules";
import {
  resolveInvoiceBranchLabels,
  type InvoiceDirection,
  type InvoiceRow,
} from "@/v2/core/invoices";
import { V2InvoiceNoCell } from "../../molecules/v2-invoice-no-cell";
import {
  PostingBadgeCell,
  TaxStatusBadgeCell,
  defaultInvoiceT,
  getPostingOptions,
  getTaxStatusOptions,
  invoiceMoneyCell,
} from "./invoiceColumns.helper";
import type { BuildInvoiceColumnsOptions } from "./invoiceShape.columns";

export const getBaseInvoiceColumns = (
  onOpen: (id: string) => void,
  direction: InvoiceDirection = "IN",
  options: BuildInvoiceColumnsOptions = {},
): V2Column<InvoiceRow>[] => {
  const t = options.t ?? defaultInvoiceT;
  const branchOptions = options.branchOptions ?? [];
  const branchMap = options.branchMap;
  const taxStatusOptions = getTaxStatusOptions(t);
  const postingOptions = getPostingOptions(t);

  return [
    {
      key: "invoiceNo",
      ...headerFilter(t("v2.invoices.columns.invoiceNo", "Số / Ký hiệu HĐ"), {
        showBlankOption: true,
      }),
      size: 210,
      mobileSlot: "title",
      cell: (row) => (
        <V2InvoiceNoCell invoice={row} onOpen={() => onOpen(row.id)} />
      ),
    },
    {
      key: "invoiceDate",
      ...headerFilter.date(t("v2.invoices.columns.invoiceDate", "Ngày lập")),
      size: 120,
      mobileSlot: "meta",
      cell: (row) => <V2TableDateCell date={row.invoiceDate} />,
    },
    {
      key: "partner",
      ...headerFilter(t("v2.invoices.columns.partner", "Đối tác / MST")),
      size: 280,
      mobileSlot: "subtitle",
      cell: (row) => (
        <div className="flex flex-col leading-tight">
          <V2Text as="span" variant="body-sm" weight="medium" truncate>
            {row.partner ||
              (direction === "IN" ? row.sellerName : row.buyerName) ||
              "—"}
          </V2Text>
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            className="font-mono"
            truncate
          >
            {row.taxCode ||
              (direction === "IN" ? row.sellerTaxCode : row.buyerTaxCode) ||
              "—"}
          </V2Text>
        </div>
      ),
    },
    {
      key: "category",
      ...headerFilter(t("v2.invoices.columns.category", "Phân loại"), {
        showBlankOption: true,
      }),
      size: 200,
      mobileSlot: "meta",
      cell: (row) => (
        <V2Text as="span" variant="body-sm" truncate>
          {row.categoryName || "—"}
        </V2Text>
      ),
    },
    {
      key: "accounting",
      label: t("v2.invoices.columns.accounting", "Tài khoản"),
      size: 220,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span" variant="body-sm" truncate>
          {describeSuggestedAccounting(
            row.suggestedAccounting,
            row.direction,
            t,
          )}
        </V2Text>
      ),
    },
    {
      key: "preVatAmount",
      ...headerFilter.amount(
        t("v2.invoices.columns.preVatAmount", "Tiền trước thuế"),
      ),
      size: 150,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      accessor: (r) => r.preVatAmount ?? r.preVat,
      cell: (row) => invoiceMoneyCell(row.preVatAmount ?? row.preVat),
      summary: {
        variant: "amount",
        metricTitle: t("v2.invoices.columns.preVatAmount", "Tiền trước thuế"),
      },
    },
    {
      key: "vatAmount",
      ...headerFilter.amount(t("v2.invoices.columns.vatAmount", "Tiền thuế")),
      size: 140,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      accessor: (r) => r.vatAmount ?? r.vat,
      cell: (row) => invoiceMoneyCell(row.vatAmount ?? row.vat),
      summary: {
        variant: "amount",
        metricTitle: t("v2.invoices.columns.vatAmount", "Tiền thuế"),
      },
    },
    {
      key: "totalAmount",
      ...headerFilter.amount(t("v2.invoices.columns.totalAmount", "Tổng tiền")),
      size: 160,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      accessor: (r) => r.totalAmount ?? r.total,
      cell: (row) => invoiceMoneyCell(row.totalAmount ?? row.total),
      summary: {
        variant: "amount",
        metricTitle: t("v2.invoices.columns.totalAmount", "Tổng tiền"),
      },
    },
    {
      key: "taxInvoiceStatus",
      ...headerFilter.select(
        t("v2.invoices.columns.taxInvoiceStatus", "Trạng thái HĐ"),
        taxStatusOptions,
      ),
      size: 150,
      mobileSlot: "meta",
      cell: (row) => TaxStatusBadgeCell(row, taxStatusOptions, t),
    },
    {
      key: "posting",
      ...headerFilter.select(
        t("v2.invoices.columns.posting", "Hạch toán"),
        postingOptions,
      ),
      size: 140,
      mobileSlot: "meta",
      cell: (row) => PostingBadgeCell(row, t),
    },
    {
      key: "branchIds",
      label: t("v2.invoices.columns.branchIds", "Chi nhánh"),
      size: 170,
      mobileSlot: "hidden",
      filter: {
        valueType: ColumnValueType.STATUS,
        filterOptions: branchOptions,
        showBlankOption: true,
      },
      cell: (row) => {
        const label = resolveInvoiceBranchLabels(row, branchMap);
        if (!label) {
          return (
            <V2Text as="span" variant="body-sm" color="muted">
              —
            </V2Text>
          );
        }
        return (
          <V2Tooltip content={label}>
            <V2Text as="span" variant="body-sm" truncate>
              {label}
            </V2Text>
          </V2Tooltip>
        );
      },
    },
  ];
};
