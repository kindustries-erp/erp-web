import { V2Progress } from "@/v2/shared/components/atoms/v2-progress";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount, formatNumber } from "@/v2/shared/utils/v2TableFormat";
import {
  debtPaidPercent,
  type InvoiceDebt,
  type InvoiceDebtPartnerType,
} from "../../../domain/entities/invoiceDebt";

type Translate = (key: string, fallback?: string) => string;

const C = "v2.invoiceDebts.columns";

const isoToVi = (value: string | null) =>
  value ? value.split("-").reverse().join("/") : "—";

const amountColumn = (
  key: "totalAmount" | "paidAmount" | "balanceAmount",
  label: string,
  strong = false,
): V2Column<InvoiceDebt> => ({
  key,
  ...headerFilter.amount(label),
  size: 160,
  enableResizing: true,
  align: TableColumnAlign.RIGHT,
  mobileSlot: key === "balanceAmount" ? "subtitle" : "meta",
  summary: { variant: "amount", metricTitle: label },
  cell: (row) => (
    <V2Text
      as="span"
      weight={strong ? "semibold" : undefined}
      className="tabular-nums"
    >
      {formatAmount(row[key])}
    </V2Text>
  ),
});

/** Cột STT do V2StandardTable tự render (`__index`), không khai báo ở đây. */
export const buildInvoiceDebtsColumns = (
  t: Translate,
  partnerType: InvoiceDebtPartnerType,
  openDetail: (row: InvoiceDebt) => void,
): V2Column<InvoiceDebt>[] => {
  const supplier = partnerType === "SUPPLIER";
  const paidLabel = supplier
    ? t(`${C}.paidOut`, "Đã trả")
    : t(`${C}.paidIn`, "Đã thu");
  return [
    {
      key: "partnerName",
      ...headerFilter(
        supplier
          ? t(`${C}.supplier`, "Nhà cung cấp")
          : t(`${C}.customer`, "Khách hàng"),
      ),
      size: 300,
      enableResizing: true,
      mobileSlot: "title",
      summary: { variant: "label", label: t(`${C}.total`, "Tổng cộng:") },
      cell: (row) => (
        <V2TableText
          text={row.partnerName ?? "—"}
          tooltip
          onTextClick={row.taxCode ? () => openDetail(row) : undefined}
          onDetailClick={row.taxCode ? () => openDetail(row) : undefined}
        />
      ),
    },
    {
      key: "taxCode",
      ...headerFilter(t(`${C}.taxCode`, "Mã số thuế")),
      size: 140,
      enableResizing: true,
      mobileSlot: "meta",
      cell: (row) =>
        row.taxCode ? <V2TableText text={row.taxCode} enableCopy /> : "—",
    },
    {
      key: "invoiceCount",
      ...headerFilter.qty(t(`${C}.invoiceCount`, "Số HĐ")),
      size: 100,
      enableResizing: true,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      summary: {
        variant: "qty",
        metricTitle: t(`${C}.invoiceCount`, "Số HĐ"),
      },
      cell: (row) => formatNumber(row.invoiceCount),
    },
    amountColumn("totalAmount", t(`${C}.totalAmount`, "Tổng hóa đơn")),
    amountColumn("paidAmount", paidLabel),
    amountColumn("balanceAmount", t(`${C}.balanceAmount`, "Còn lại"), true),
    {
      key: "progress",
      label: t(`${C}.progress`, "Tiến độ"),
      size: 140,
      mobileSlot: "hidden",
      cell: (row) => {
        const percent = debtPaidPercent(row);
        return percent === null ? (
          "—"
        ) : (
          <V2Progress
            value={percent}
            showValue
            tone={percent >= 100 ? "emerald" : "primary"}
            label={paidLabel}
          />
        );
      },
    },
    {
      key: "maxAgingDays",
      ...headerFilter.qty(t(`${C}.maxAgingDays`, "Tuổi nợ (ngày)")),
      size: 130,
      enableResizing: true,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      cell: (row) =>
        row.maxAgingDays === null ? "—" : formatNumber(row.maxAgingDays),
    },
    {
      key: "lastInvoiceDate",
      ...headerFilter.date(t(`${C}.lastInvoiceDate`, "HĐ gần nhất")),
      size: 130,
      enableResizing: true,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => isoToVi(row.lastInvoiceDate),
    },
  ];
};
