import { V2Text, type V2Column } from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type {
  CashflowManagementRow,
  CashflowRowInvoice,
} from "../../../api/dtos/cashflowManagement.dto";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.cashflowManagement.${key}`;

const NETOFF_STATUSES = ["NONE", "PARTIAL", "FULL"] as const;
const NETOFF_COLOR = {
  NONE: "muted",
  PARTIAL: "warning",
  FULL: "success",
} as const;

const invoiceLabel = (i: CashflowRowInvoice) =>
  [i.serialNo, i.invoiceNo].filter(Boolean).join(" ") || "—";

/** Cột hóa đơn (link V2 và cấn trừ V1), trạng thái liên kết và trạng thái cấn trừ. */
export const buildCashflowInvoiceColumns = (
  t: Translate,
): V2Column<CashflowManagementRow>[] => [
  {
    key: "invoiceNo",
    ...headerFilter(t(k("columns.invoice"))),
    size: 180,
    cell: (row) => {
      const text = (row.invoices ?? []).map(invoiceLabel).join(", ");
      return (
        <V2Text as="span" truncate title={text}>
          {text || "—"}
        </V2Text>
      );
    },
  },
  {
    key: "linkStatus",
    ...headerFilter.select(t(k("columns.linkStatus")), [
      { value: "LINKED", label: t(k("linkStatus.LINKED")) },
      { value: "UNLINKED", label: t(k("linkStatus.UNLINKED")) },
    ]),
    size: 130,
    mobileSlot: "badge",
    cell: (row) => {
      const linked = !!row.invoices?.length;
      return (
        <V2Text as="span" color={linked ? "success" : "muted"}>
          {t(k(`linkStatus.${linked ? "LINKED" : "UNLINKED"}`))}
        </V2Text>
      );
    },
  },
  {
    key: "netoffStatus",
    ...headerFilter.select(
      t(k("columns.netoffStatus")),
      NETOFF_STATUSES.map((value) => ({
        value,
        label: t(k(`netoffStatus.${value}`)),
      })),
    ),
    size: 120,
    mobileSlot: "badge",
    cell: (row) => (
      <V2Text as="span" color={NETOFF_COLOR[row.netoffStatus ?? "NONE"]}>
        {row.netoffStatus ? t(k(`netoffStatus.${row.netoffStatus}`)) : "—"}
      </V2Text>
    ),
  },
  {
    key: "unnettedAmount",
    ...headerFilter.amount(t(k("columns.unnettedAmount"))),
    size: 140,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (row) => (
      <V2Text as="span">
        {row.unnettedAmount === undefined
          ? "—"
          : formatAmount(row.unnettedAmount)}
      </V2Text>
    ),
  },
];
