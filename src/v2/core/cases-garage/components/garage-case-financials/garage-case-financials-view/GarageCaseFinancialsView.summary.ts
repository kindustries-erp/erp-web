import type { DrawerRowProps } from "@/v2/shared/components/molecules/v2-drawer-field";
import type { TranslateFn } from "@/v2/shared/components/organisms/v2-document-traceability";
import type {
  GarageCaseFinancialSummary,
  GarageCasePayerCollection,
} from "../../../cases";
import { formatQuoteMoney } from "../../garage-case-quote/garage-quote-summary/GarageQuoteSummary.sections";

const K = "v2.garageCaseFinancials.summary.";

type SummaryRow = DrawerRowProps & { key: string; hidden?: boolean };

const moneyRow = (
  t: TranslateFn,
  key: string,
  value: number | null,
  extra: Partial<SummaryRow> = {},
): SummaryRow => ({
  key,
  label: t(`${K}${key}`),
  value: formatQuoteMoney(value),
  ...extra,
});

const payerText = (t: TranslateFn, item: GarageCasePayerCollection): string => {
  const parts = [
    `${t(`${K}due`)} ${formatQuoteMoney(item.due)}`,
    `${t(`${K}collected`)} ${formatQuoteMoney(item.collected)}`,
  ];
  if (item.remaining !== null) {
    parts.push(`${t(`${K}remaining`)} ${formatQuoteMoney(item.remaining)}`);
  }
  if (item.overCollected) {
    parts.push(
      `${t(`${K}overCollected`)} ${formatQuoteMoney(item.overCollected)}`,
    );
  }
  return parts.join(" · ");
};

/** Bên không phải trả và không thu được gì thì không cần dòng riêng. */
const hasMoney = (item: GarageCasePayerCollection) =>
  Boolean(item.due) || item.collected !== 0;

export function buildReceivableSummaryRows(
  receivable: GarageCaseFinancialSummary["receivable"],
  t: TranslateFn,
): SummaryRow[] {
  const payers = receivable.payers.filter(hasMoney);
  return [
    moneyRow(t, "receivableTotal", receivable.total),
    moneyRow(t, "paid", receivable.paid),
    moneyRow(t, "outstanding", receivable.outstanding, {
      valueClassName: "font-semibold",
    }),
    moneyRow(t, "overCollectedTotal", receivable.overCollected, {
      hidden: !receivable.overCollected,
      valueClassName: "text-warn-fg",
    }),
    moneyRow(t, "unassignedCommission", receivable.unassignedCommission, {
      hidden: !receivable.unassignedCommission,
    }),
    ...payers.map<SummaryRow>((item) => ({
      key: item.payer,
      label: t(`${K}payer.${item.payer}`),
      value: payerText(t, item),
      multiline: 3,
    })),
  ];
}

export function buildPayableSummaryRows(
  payable: GarageCaseFinancialSummary["payable"],
  t: TranslateFn,
): SummaryRow[] {
  const outsidePayable = (payable.cost ?? 0) - (payable.amount ?? 0);
  return [
    moneyRow(t, "cost", payable.cost),
    moneyRow(t, "generalCommissionOutside", outsidePayable, {
      hidden: !outsidePayable,
    }),
    moneyRow(t, "payableAmount", payable.amount, {
      hidden: !outsidePayable,
    }),
    moneyRow(t, "paidOut", payable.paidOut),
    moneyRow(t, "commissionPaid", payable.commissionPaid, {
      hidden: !payable.commissionPaid,
    }),
    moneyRow(t, "payableRemaining", payable.remaining, {
      valueClassName: "font-semibold",
    }),
    moneyRow(t, "overPaid", payable.overPaid, {
      hidden: !payable.overPaid,
      valueClassName: "text-warn-fg",
    }),
    moneyRow(t, "supplierExcess", payable.supplierExcess, {
      hidden: !payable.supplierExcess,
      valueClassName: "text-warn-fg",
    }),
  ];
}

/** Các dòng chỉ hiện khi có số bất thường, giữ lại ở bản rút gọn. */
const NOTABLE = new Set([
  "overCollectedTotal",
  "unassignedCommission",
  "generalCommissionOutside",
  "commissionPaid",
  "overPaid",
  "supplierExcess",
]);

const compactRow = (
  t: TranslateFn,
  key: string,
  [total, done, left]: [string, number | null][],
): SummaryRow => ({
  key,
  label: t(`${K}${total[0]}`),
  value: [
    formatQuoteMoney(total[1]),
    ...[done, left].map(
      ([name, value]) => `${t(`${K}${name}`)} ${formatQuoteMoney(value)}`,
    ),
  ].join(" · "),
  multiline: 3,
});

/** Bản rút gọn: một dòng tổng và các dòng bất thường; chi tiết từng bên nằm ở danh sách khoản. */
export const compactReceivableRows = (
  receivable: GarageCaseFinancialSummary["receivable"],
  t: TranslateFn,
): SummaryRow[] => [
  compactRow(t, "receivable", [
    ["receivableTotal", receivable.total],
    ["paid", receivable.paid],
    ["outstanding", receivable.outstanding],
  ]),
  ...buildReceivableSummaryRows(receivable, t).filter((r) =>
    NOTABLE.has(r.key),
  ),
];

export const compactPayableRows = (
  payable: GarageCaseFinancialSummary["payable"],
  t: TranslateFn,
): SummaryRow[] => [
  compactRow(t, "payable", [
    ["payableAmount", payable.amount],
    ["paidOut", payable.paidOut],
    ["payableRemaining", payable.remaining],
  ]),
  ...buildPayableSummaryRows(payable, t).filter((r) => NOTABLE.has(r.key)),
];
