import { headerFilter } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import {
  GarageCaseColumnKey as Key,
  GarageCaseEinvoiceFilter as EinvoiceFilter,
  type GarageCaseColumnContext,
} from "./GarageCaseColumns.type";
import { GarageCaseAmountText } from "./garage-case-amount-text";
import { GarageCaseEinvoiceCell } from "./garage-case-einvoice-cell";
import { GarageCaseIssuedInvoiceCell } from "./garage-case-issued-invoice-cell";
import { GarageCaseMarginBadge } from "./garage-case-margin-badge";
import { GarageCaseVatCell } from "./garage-case-vat-cell";

/** Số hóa đơn, HĐ Viettel, thuế GTGT, doanh thu, chi phí, lãi, biên lãi. Chỉ phiếu hoàn thành mới có doanh thu, chi phí, lãi. */
export function buildGarageCaseProfitColumns(
  ctx: GarageCaseColumnContext,
): V2Column<GarageCaseListItem>[] {
  const { t } = ctx;
  const label = (key: Key, fallback: string) =>
    t(`v2.garageCases.columns.${key}`, fallback);
  const amountColumn = (
    key: Key.REVENUE | Key.COST | Key.PROFIT,
    fallback: string,
  ): V2Column<GarageCaseListItem> => ({
    key,
    ...headerFilter.amount(label(key, fallback), { showBlankOption: true }),
    size: 140,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    summary: { variant: "amount" },
    cell: (row) => (
      <GarageCaseAmountText
        value={row[key]}
        tone={
          key !== Key.PROFIT
            ? "default"
            : Number(row.profit) < 0
              ? "negative"
              : "positive"
        }
      />
    ),
  });

  return [
    {
      key: Key.INVOICE_NUMBERS,
      ...headerFilter(label(Key.INVOICE_NUMBERS, "Số hóa đơn"), {
        showBlankOption: true,
      }),
      size: 140,
      mobileSlot: "hidden",
      cell: (row) => (
        <GarageCaseIssuedInvoiceCell
          item={row}
          onOpenFinancials={() => ctx.onOpenFinancials(row)}
        />
      ),
    },
    {
      key: Key.EINVOICES,
      ...headerFilter.select(label(Key.EINVOICES, "HĐ Viettel"), [
        {
          value: EinvoiceFilter.CUSTOMER,
          label: t(
            "v2.garageCases.einvoice.toCustomer",
            "Đã xuất cho khách hàng",
          ),
        },
        {
          value: EinvoiceFilter.INSURER,
          label: t("v2.garageCases.einvoice.toInsurer", "Đã xuất cho bảo hiểm"),
        },
        {
          value: EinvoiceFilter.NONE,
          label: t("v2.garageCases.einvoice.none", "Chưa xuất"),
        },
      ]),
      size: 210,
      mobileSlot: "hidden",
      cell: (row) => <GarageCaseEinvoiceCell item={row} />,
    },
    {
      key: Key.VAT,
      ...headerFilter.select(label(Key.VAT, "Thuế GTGT"), [
        { value: "YES", label: t("v2.garageCases.invoice.hasVat", "Có VAT") },
        {
          value: "NO",
          label: t("v2.garageCases.invoice.noVat", "Không VAT"),
        },
      ]),
      size: 140,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => <GarageCaseVatCell item={row} />,
    },
    amountColumn(Key.REVENUE, "Doanh thu"),
    amountColumn(Key.COST, "Chi phí"),
    amountColumn(Key.PROFIT, "Lợi nhuận"),
    {
      key: Key.MARGIN,
      ...headerFilter.qty(label(Key.MARGIN, "Biên LN"), {
        showBlankOption: true,
        formatOptionLabel: (value) => `${value}%`,
      }),
      size: 110,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => <GarageCaseMarginBadge margin={row.margin} />,
    },
  ];
}
