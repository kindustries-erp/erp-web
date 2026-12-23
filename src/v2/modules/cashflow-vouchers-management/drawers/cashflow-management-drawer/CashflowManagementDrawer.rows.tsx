import { formatDateTimeParts, V2Text } from "@/v2/shared/components";
import type { DrawerRowConfig } from "@/v2/shared/components/molecules/v2-drawer-field";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { b03CodeOf } from "@/v2/core/cashflow-vouchers";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { invoiceStatusOf } from "@/v2/core/cashflow-vouchers";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.cashflowManagement.${key}`;

/** Dữ liệu gốc của sao kê / phiếu quỹ: API khóa, chỉ đọc. */
export const buildCashflowInfoRows = (
  t: Translate,
  record: CashflowManagementDetail,
): DrawerRowConfig[] => {
  const when = formatDateTimeParts(record.transactedAt);
  return [
    {
      key: "transDate",
      label: t(k("columns.transDate")),
      value: when ? [when.date, when.time].filter(Boolean).join(" ") : "—",
    },
    {
      key: "amount",
      label: t(k("drawer.amount")),
      value: (
        <V2Text
          as="span"
          weight="semibold"
          color={record.signedAmount < 0 ? "destructive" : "success"}
        >
          {record.signedAmount < 0 ? "−" : "+"}
          {formatAmount(Math.abs(record.signedAmount))}
        </V2Text>
      ),
    },
    {
      key: "account",
      label: t(k("columns.account")),
      value: record.accountName || "—",
    },
    {
      key: "reference",
      label: t(k("columns.referenceNumber")),
      value: record.referenceNumber || "—",
      copyable: !!record.referenceNumber,
      copyText: record.referenceNumber ?? undefined,
    },
    {
      key: "description",
      label: t(k("columns.description")),
      value: record.description || "—",
      multiline: true,
    },
    {
      key: "correspondent",
      label: t(k("drawer.correspondent")),
      value:
        [
          record.correspondentName,
          record.correspondentAccount,
          record.correspondentBank,
        ]
          .filter(Boolean)
          .join(" · ") || "—",
      multiline: true,
    },
    {
      key: "balance",
      label: t(k("columns.balance")),
      value: record.balance === null ? "—" : formatAmount(record.balance),
    },
  ];
};

/** Nhãn quản trị ở chế độ xem. */
export const buildCashflowLabelRows = (
  t: Translate,
  record: CashflowManagementDetail,
  branchNames: string,
): DrawerRowConfig[] => {
  const attr = (group: string, value: string | null) =>
    value ? t(`v2.cashflowVouchers.${group}.${value}`, value) : "—";
  return [
    {
      key: "partner",
      label: t(k("columns.partner")),
      value: record.partnerMasterName || record.partnerName || "—",
    },
    {
      key: "branches",
      label: t(k("columns.branches")),
      value: branchNames || "—",
    },
    {
      key: "classification",
      label: t(k("columns.classification")),
      value: attr("classification", record.cashflowClassification),
    },
    {
      key: "purpose",
      label: t(k("columns.purpose")),
      value: (() => {
        const code = b03CodeOf(
          record.cashflowPurpose,
          record.signedAmount < 0 ? "OUT" : "IN",
        );
        const label = attr("purpose", record.cashflowPurpose);
        return code ? `${label} (B03 ${code})` : label;
      })(),
    },
    {
      key: "hasInvoice",
      label: t(k("columns.hasInvoice")),
      value: t(
        `v2.cashflowVouchers.invoiceStatus.${invoiceStatusOf(record) ?? "unset"}`,
      ),
    },
    {
      key: "note",
      label: t(k("drawer.note")),
      value: record.note || "—",
      multiline: true,
    },
  ];
};
