import type * as React from "react";
import { describeSuggestedAccounting } from "@/v2/core/posting-rules";
import { V2Text } from "@/v2/shared/components/atoms";
import type { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { CashflowManagementDetail } from "../../../api/dtos/cashflowManagement.dto";

type Translate = ReturnType<typeof useV2Translation>["t"];

export interface CashflowCompareRow {
  key: string;
  label: string;
  render: (r: CashflowManagementDetail) => React.ReactNode;
}

const formatMoney = (value: number | null | undefined) =>
  value != null && Number.isFinite(value) ? `${formatAmount(value)} ₫` : "—";

const formatDate = (iso: string | null | undefined) =>
  iso ? iso.slice(0, 10).split("-").reverse().join("/") : "—";

/** Các chỉ tiêu so sánh, theo thứ tự hiển thị. */
export const buildCashflowCompareRows = (
  t: Translate,
): CashflowCompareRow[] => [
  {
    key: "source",
    label: t("v2.cashflowManagement.compare.source", "Nguồn tiền"),
    render: (r) =>
      t(
        `v2.cashflowManagement.tabs.${r.sourceType}`,
        r.sourceType === "BANK" ? "Ngân hàng" : "Sổ quỹ",
      ),
  },
  {
    key: "account",
    label: t("v2.cashflowManagement.columns.account", "Tài khoản / sổ quỹ"),
    render: (r) =>
      r.sourceType === "BANK"
        ? [r.bankCode, r.accountNumber].filter(Boolean).join(" · ") ||
          r.accountName ||
          "—"
        : r.accountName || "—",
  },
  {
    key: "transDate",
    label: t("v2.cashflowManagement.columns.transDate", "Ngày"),
    render: (r) => formatDate(r.transDate) || "—",
  },
  {
    key: "direction",
    label: t("v2.cashflowManagement.voucherForm.direction", "Loại"),
    render: (r) =>
      r.creditAmount > 0
        ? t("v2.cashflowManagement.voucherForm.directions.IN", "Thu")
        : t("v2.cashflowManagement.voucherForm.directions.OUT", "Chi"),
  },
  {
    key: "amount",
    label: t("v2.cashflowManagement.drawer.amount", "Số tiền"),
    render: (r) => (
      <V2Text
        as="span"
        variant="caption"
        className="font-semibold tabular-nums text-foreground"
      >
        {formatMoney(r.amount)}
      </V2Text>
    ),
  },
  {
    key: "balance",
    label: t("v2.cashflowManagement.columns.balance", "Số dư"),
    render: (r) => (
      <V2Text
        as="span"
        variant="caption"
        className="tabular-nums text-foreground"
      >
        {formatMoney(r.balance)}
      </V2Text>
    ),
  },
  {
    key: "unnettedAmount",
    label: t("v2.cashflowManagement.columns.unnettedAmount", "Chưa cấn"),
    render: (r) => (
      <V2Text
        as="span"
        variant="caption"
        className="tabular-nums text-foreground"
      >
        {formatMoney(r.unnettedAmount)}
      </V2Text>
    ),
  },
  {
    key: "partner",
    label: t("v2.cashflowManagement.columns.partner", "Đối tác"),
    render: (r) =>
      r.partnerMasterName || r.partnerName || r.correspondentName || "—",
  },
  {
    key: "classification",
    label: t("v2.cashflowManagement.columns.classification", "Phân loại"),
    render: (r) =>
      r.cashflowClassification
        ? t(
            `v2.cashflowVouchers.classification.${r.cashflowClassification}`,
            r.cashflowClassification,
          )
        : "—",
  },
  {
    key: "purpose",
    label: t("v2.cashflowManagement.columns.purpose", "Mục đích"),
    render: (r) =>
      r.cashflowPurpose
        ? t(
            `v2.cashflowVouchers.purpose.${r.cashflowPurpose}`,
            r.cashflowPurpose,
          )
        : "—",
  },
  {
    key: "accounting",
    label: t("v2.cashflowManagement.columns.accounting", "Tài khoản"),
    render: (r) =>
      describeSuggestedAccounting(
        r.suggestedAccounting,
        r.creditAmount > 0 ? "IN" : "OUT",
        t,
      ) || "—",
  },
  {
    key: "linkedInvoices",
    label: t("v2.cashflowManagement.columns.invoice", "Hóa đơn"),
    render: (r) =>
      r.linkedInvoices?.length
        ? r.linkedInvoices
            .map((inv) =>
              [inv.serialNo, inv.invoiceNo].filter(Boolean).join("-"),
            )
            .join(", ")
        : "—",
  },
  {
    key: "description",
    label: t("v2.cashflowManagement.columns.description", "Diễn giải"),
    render: (r) => r.description || "—",
  },
  {
    key: "note",
    label: t("v2.cashflowManagement.voucherForm.section.note", "Ghi chú"),
    render: (r) => r.note || "—",
  },
];
