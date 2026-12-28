import { formatDateTimeParts, V2Text } from "@/v2/shared/components";
import type { DrawerRowConfig } from "@/v2/shared/components/molecules/v2-drawer-field";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { b03CodeOf, invoiceStatusOf } from "@/v2/core/cashflow-vouchers";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.cashflowManagement.${key}`;

const attrOf = (t: Translate, group: string, value: string | null) =>
  value ? t(`v2.cashflowVouchers.${group}.${value}`, value) : "—";

/** Thông tin giao dịch: bốn ô đầu cùng chỗ với bốn ô chính của form. */
export const buildCashflowInfoRows = (
  t: Translate,
  record: CashflowManagementDetail,
): DrawerRowConfig[] => {
  const when = formatDateTimeParts(record.transactedAt);
  const isOut = record.signedAmount < 0;
  const b03 = b03CodeOf(record.cashflowPurpose, isOut ? "OUT" : "IN");
  const purpose = attrOf(t, "purpose", record.cashflowPurpose);
  return [
    {
      key: "direction",
      label: t(k("voucherForm.direction")),
      value: t(k(`voucherForm.directions.${isOut ? "OUT" : "IN"}`)),
    },
    {
      key: "amount",
      label: t(k("drawer.amount")),
      value: (
        <V2Text
          as="span"
          weight="semibold"
          color={isOut ? "destructive" : "success"}
        >
          {isOut ? "−" : "+"}
          {formatAmount(Math.abs(record.signedAmount))}
        </V2Text>
      ),
    },
    {
      key: "transDate",
      label: t(k("columns.transDate")),
      value: when ? [when.date, when.time].filter(Boolean).join(" ") : "—",
    },
    {
      key: "account",
      label: t(k(`voucherForm.account.${record.sourceType}`)),
      value: record.accountName || "—",
    },
    {
      key: "purpose",
      label: t(k("columns.purpose")),
      value: b03 ? `${purpose} (B03 ${b03})` : purpose,
    },
    {
      key: "reference",
      label: t(k("columns.referenceNumber")),
      value: record.referenceNumber || "—",
      copyable: !!record.referenceNumber,
      copyText: record.referenceNumber ?? undefined,
    },
    {
      key: "balance",
      label: t(k("columns.balance")),
      value: record.balance === null ? "—" : formatAmount(record.balance),
    },
    {
      key: "hasInvoice",
      label: t(k("columns.hasInvoice")),
      value: t(
        `v2.cashflowVouchers.invoiceStatus.${invoiceStatusOf(record) ?? "unset"}`,
      ),
    },
    {
      key: "description",
      label: t(k("columns.description")),
      value: record.description || "—",
      className: "col-span-2 lg:col-span-4",
    },
  ];
};

/** Đối tượng trong danh mục và thông tin ngân hàng ghi trên sao kê. */
export const buildCashflowPartyRows = (
  t: Translate,
  record: CashflowManagementDetail,
): DrawerRowConfig[] => {
  const account = [record.correspondentAccount, record.correspondentBank]
    .filter(Boolean)
    .join(" · ");
  return [
    {
      key: "partner",
      label: t(k("voucherForm.partner")),
      // Chưa gắn danh mục thì `partnerName` chỉ là tên chép từ sao kê.
      value: record.partnerId
        ? record.partnerMasterName || record.partnerName || "—"
        : t(k("drawer.noPartner")),
    },
    {
      key: "statementName",
      label: t(k(`voucherForm.statementName.${record.sourceType}`)),
      value: record.correspondentName || record.partnerName || "—",
    },
    {
      key: "correspondent",
      label: t(k("drawer.correspondent")),
      value: account,
      hidden: !account,
    },
  ];
};

/** Nhãn quản trị ở chế độ xem. */
export const buildCashflowLabelRows = (
  t: Translate,
  record: CashflowManagementDetail,
  branchNames: string,
): DrawerRowConfig[] => [
  {
    key: "branches",
    label: t(k("columns.branches")),
    value: branchNames || "—",
  },
  {
    key: "classification",
    label: t(k("columns.classification")),
    value: attrOf(t, "classification", record.cashflowClassification),
  },
];
