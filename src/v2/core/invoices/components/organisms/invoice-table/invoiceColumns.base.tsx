import {
  V2Text,
  V2Tooltip,
  headerFilter,
  type V2Column,
} from "@/v2/shared/components";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { describeSuggestedAccounting } from "@/v2/core/posting-rules";
import {
  INVOICE_PURPOSE_GROUPS,
  invoicePurposeGroupKey,
  resolveInvoiceBranchLabels,
  type InvoiceDirection,
  type InvoiceRow,
} from "@/v2/core/invoices";
import { InvoiceTaxStatusBadge } from "../../molecules/invoice-tax-status-badge";
import {
  PostingBadgeCell,
  defaultInvoiceT,
  getPostingOptions,
  getTaxStatusOptions,
} from "./invoiceColumns.helper";
import { getIdentityInvoiceColumns } from "./invoiceColumns.identity";
import {
  getDebtInvoiceColumns,
  getMoneyInvoiceColumns,
} from "./invoiceColumns.money";
import { getPdfStatusColumn } from "./invoiceColumns.pdf";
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
    ...getIdentityInvoiceColumns(t, onOpen, direction),
    getPdfStatusColumn(t),
    {
      key: "category",
      ...headerFilter(t("v2.invoices.columns.category", "Mục đích"), {
        showBlankOption: true,
      }),
      size: 180,
      mobileSlot: "meta",
      cell: (row) => (
        <V2Text as="span" variant="body-sm" truncate>
          {row.categoryName || "—"}
        </V2Text>
      ),
    },
    {
      key: "categoryGroup",
      ...headerFilter.select(
        t("v2.invoices.columns.categoryGroup", "Phân loại"),
        INVOICE_PURPOSE_GROUPS.map((value) => ({
          value,
          label: t(invoicePurposeGroupKey(value)),
        })),
      ),
      size: 150,
      mobileSlot: "meta",
      cell: (row) => (
        <V2Text as="span" variant="body-sm" truncate>
          {row.categoryGroup
            ? t(invoicePurposeGroupKey(row.categoryGroup))
            : "—"}
        </V2Text>
      ),
    },
    {
      key: "accounting",
      label: t("v2.invoices.columns.accounting", "Tài khoản"),
      size: 200,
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
    ...getMoneyInvoiceColumns(t),
    ...getDebtInvoiceColumns(t, onOpen),
    {
      key: "taxInvoiceStatus",
      ...headerFilter.select(
        t("v2.invoices.columns.taxInvoiceStatus", "Trạng thái HĐ"),
        taxStatusOptions,
      ),
      size: 162,
      mobileSlot: "meta",
      cell: (row) => <InvoiceTaxStatusBadge invoice={row} />,
    },
    {
      key: "posting",
      ...headerFilter.select(
        t("v2.invoices.columns.posting", "Hạch toán"),
        postingOptions,
      ),
      size: 136,
      mobileSlot: "meta",
      cell: (row) => PostingBadgeCell(row, t),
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
