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
  buildCashflowAmountColumns,
  buildCashflowKindColumn,
  CASHFLOW_CLASSIFICATION_VALUES,
  CASHFLOW_PURPOSE_VALUES,
  CashflowKind,
} from "@/v2/core/cashflow-vouchers";
import { describeSuggestedAccounting } from "@/v2/core/posting-rules";
import type {
  CashflowManagementRow,
  CashflowSourceType,
} from "../../../api/dtos/cashflowManagement.dto";
import {
  CASHFLOW_INVOICE_STATUSES,
  invoiceStatusOf,
} from "@/v2/core/cashflow-vouchers";
import { buildCashflowInvoiceColumns } from "./cashflowManagement.invoiceColumns";
import { V2_PERIOD_DATE_KEY } from "@/v2/shared/utils/v2MonthFilter";

type Translate = (key: string, fallback?: string) => string;

export interface CashflowManagementColumnOptions {
  sourceType?: CashflowSourceType;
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

/** Cột bảng sao kê / sổ quỹ. STT do bảng tự render. Khóa cột trùng khóa lọc/sắp của API. */
export const buildCashflowManagementColumns = (
  t: Translate,
  {
    sourceType = "BANK",
    openDetail,
    branchOptions,
  }: CashflowManagementColumnOptions,
): V2Column<CashflowManagementRow>[] => {
  const options = (prefix: string, values: readonly string[]) =>
    values.map((v) => ({ value: v, label: t(attr(`${prefix}.${v}`), v) }));
  const branchCode = new Map(
    branchOptions.map((b) => [b.value, b.label.split(" — ")[0]]),
  );

  const accountColumns: V2Column<CashflowManagementRow>[] =
    sourceType === "BANK"
      ? [
          {
            key: "bankCode",
            ...headerFilter(t(k("bankCode"))),
            size: 120,
            mobileSlot: "hidden",
            cell: (row) => text(row.bankCode),
          },
          {
            key: "accountNumber",
            ...headerFilter(t(k("accountNumber"))),
            size: 160,
            mobileSlot: "hidden",
            cell: (row) =>
              row.accountNumber ? (
                <V2TableText text={row.accountNumber} enableCopy />
              ) : (
                text(null)
              ),
          },
        ]
      : [
          {
            key: "accountName",
            ...headerFilter(t(k("cashBook"))),
            size: 180,
            mobileSlot: "hidden",
            cell: (row) => text(row.accountName),
          },
        ];

  return [
    buildCashflowKindColumn(t, {
      key: "voucherType",
      kinds: [CashflowKind.RECEIPT, CashflowKind.PAYMENT],
    }),
    {
      key: "transDate",
      ...headerFilter.date(t(k("transDate"))),
      size: 160,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "subtitle",
      cell: (row) => (
        <V2TableDateCell
          date={row.transDate}
          timeFallback={row.transactedAt}
          inline
        />
      ),
    },
    {
      key: V2_PERIOD_DATE_KEY,
      ...headerFilter.month(t(k("periodDate"))),
      size: 120,
      mobileSlot: "hidden",
      defaultHidden: true,
      cell: (row) => <V2TableDateCell date={row.transDate} />,
    },
    ...accountColumns,
    {
      key: "referenceNumber",
      ...headerFilter(t(k("referenceNumber"))),
      size: 208,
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
    ...buildCashflowAmountColumns<CashflowManagementRow>(t),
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
    {
      key: "invoiceStatus",
      ...headerFilter.select(
        t(k("hasInvoice")),
        CASHFLOW_INVOICE_STATUSES.map((value) => ({
          value,
          label: t(`v2.cashflowVouchers.invoiceStatus.${value}`),
        })),
      ),
      size: 120,
      mobileSlot: "hidden",
      cell: (row) => {
        const status = invoiceStatusOf(row);
        return text(status && t(`v2.cashflowVouchers.invoiceStatus.${status}`));
      },
    },
    {
      key: "accounting",
      label: t(k("accounting")),
      size: 220,
      mobileSlot: "hidden",
      cell: (row) =>
        text(
          describeSuggestedAccounting(
            row.suggestedAccounting,
            row.creditAmount > 0 ? "IN" : "OUT",
            t,
          ),
        ),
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
