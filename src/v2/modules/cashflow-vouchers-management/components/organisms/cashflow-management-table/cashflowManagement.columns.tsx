import {
  V2TableDateCell,
  V2TableText,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import {
  TableColumnAlign,
  type V2FilterOption,
} from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  CASHFLOW_CLASSIFICATION_VALUES,
  CASHFLOW_PURPOSE_VALUES,
} from "@/v2/core/cashflow-vouchers";
import type { CashflowManagementRow } from "../../../api/dtos/cashflowManagement.dto";
import { buildCashflowInvoiceColumns } from "./cashflowManagement.invoiceColumns";

type Translate = (key: string, fallback?: string) => string;

export interface CashflowManagementColumnOptions {
  openDetail: (id: string) => void;
  branchOptions: V2FilterOption[];
}

const k = (key: string) => `v2.cashflowManagement.columns.${key}`;
const attr = (key: string) => `v2.cashflowVouchers.${key}`;

const text = (value: string | null) => (
  <V2Text as="span" truncate>
    {value || "—"}
  </V2Text>
);

const money = (
  t: Translate,
  key: "creditAmount" | "debitAmount",
  label: "credit" | "debit",
): V2Column<CashflowManagementRow> => ({
  key,
  ...headerFilter.amount(t(k(label))),
  size: 140,
  align: TableColumnAlign.RIGHT,
  mobileSlot: "meta",
  summary: { variant: "amount" },
  cell: (row) =>
    row[key] ? (
      <V2Text
        as="span"
        weight="semibold"
        color={label === "credit" ? "success" : "destructive"}
      >
        {formatAmount(row[key])}
      </V2Text>
    ) : null,
});

/** Cột bảng sao kê / sổ quỹ. STT do bảng tự render. Khóa cột trùng khóa lọc/sắp của API. */
export const buildCashflowManagementColumns = (
  t: Translate,
  { openDetail, branchOptions }: CashflowManagementColumnOptions,
): V2Column<CashflowManagementRow>[] => {
  const options = (prefix: string, values: readonly string[]) =>
    values.map((v) => ({ value: v, label: t(attr(`${prefix}.${v}`), v) }));
  const branchCode = new Map(
    branchOptions.map((b) => [b.value, b.label.split(" — ")[0]]),
  );

  return [
    {
      key: "transDate",
      ...headerFilter.date(t(k("transDate"))),
      size: 120,
      mobileSlot: "subtitle",
      cell: (row) => (
        <V2TableDateCell date={row.transDate} timeFallback={row.transactedAt} />
      ),
    },
    {
      key: "accountName",
      label: t(k("account")),
      size: 180,
      mobileSlot: "hidden",
      cell: (row) => text(row.accountName),
    },
    {
      key: "referenceNumber",
      ...headerFilter(t(k("referenceNumber"))),
      size: 150,
      mobileSlot: "title",
      cell: (row) => (
        <V2TableText
          text={row.referenceNumber || row.voucherCode}
          enableCopy
          onDetailClick={() => openDetail(row.id)}
        />
      ),
    },
    {
      key: "description",
      ...headerFilter(t(k("description"))),
      size: 280,
      cell: (row) => text(row.description),
    },
    money(t, "creditAmount", "credit"),
    money(t, "debitAmount", "debit"),
    {
      key: "balance",
      ...headerFilter.amount(t(k("balance"))),
      size: 140,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) =>
        text(row.balance === null ? null : formatAmount(row.balance)),
    },
    {
      key: "partnerName",
      ...headerFilter(t(k("partner"))),
      size: 180,
      cell: (row) =>
        text(row.partnerMasterName || row.partnerName || row.correspondentName),
    },
    {
      key: "cashflowClassification",
      ...headerFilter.select(
        t(k("classification")),
        options("classification", CASHFLOW_CLASSIFICATION_VALUES),
      ),
      size: 150,
      mobileSlot: "hidden",
      cell: (row) =>
        text(
          row.cashflowClassification &&
            t(attr(`classification.${row.cashflowClassification}`)),
        ),
    },
    {
      key: "cashflowPurpose",
      ...headerFilter.select(
        t(k("purpose")),
        options("purpose", CASHFLOW_PURPOSE_VALUES),
      ),
      size: 170,
      mobileSlot: "hidden",
      cell: (row) =>
        text(row.cashflowPurpose && t(attr(`purpose.${row.cashflowPurpose}`))),
    },
    ...buildCashflowInvoiceColumns(t),
    {
      key: "branchIds",
      label: t(k("branches")),
      size: 140,
      mobileSlot: "hidden",
      cell: (row) =>
        text(
          row.branchIds
            .map((id) => branchCode.get(id))
            .filter(Boolean)
            .join(", "),
        ),
    },
  ];
};
