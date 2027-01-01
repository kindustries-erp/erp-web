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

/** Hai dòng hoa hồng chung đứng một mình, không có tổng ở trên, nên nói rõ là chưa nằm trong thẻ. */
const COMPACT_LABEL = new Set([
  "unassignedCommission",
  "generalCommissionOutside",
]);

const notableRows = (rows: SummaryRow[], t: TranslateFn): SummaryRow[] =>
  rows
    .filter((r) => NOTABLE.has(r.key))
    .map((r) =>
      COMPACT_LABEL.has(r.key) ? { ...r, label: t(`${K}${r.key}Compact`) } : r,
    );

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

/** Số phải thu hoặc phải trả mà bảng đối soát đang hiện ở đầu thẻ. */
export interface GarageCaseShownTotal {
  due: number;
  remaining: number;
}

/** Chỉ so khi API có số; lệch dưới một đồng coi là bằng. */
const differs = (value: number | null, shown: number) =>
  value !== null && Math.abs(value - shown) >= 1;

/** Hoa hồng chung chưa phân bên chưa thành khoản nợ nên thẻ không có; phần này đã có dòng riêng. */
const withoutUnassigned = (
  receivable: GarageCaseFinancialSummary["receivable"],
  key: "total" | "outstanding",
): number | null => {
  const value = receivable[key];
  return value === null
    ? null
    : Math.max(0, value - (receivable.unassignedCommission ?? 0));
};

/**
 * Bản rút gọn khi đã có bảng đối soát: chỉ các dòng bất thường, vì tổng nằm ở đầu thẻ. Tổng của phiếu khác số trên
 * thẻ thì hiện thêm dòng tổng, để không giấu phần lệch.
 */
export const compactReceivableRows = (
  receivable: GarageCaseFinancialSummary["receivable"],
  shown: GarageCaseShownTotal | undefined,
  t: TranslateFn,
): SummaryRow[] => [
  ...(!shown ||
  differs(withoutUnassigned(receivable, "total"), shown.due) ||
  differs(withoutUnassigned(receivable, "outstanding"), shown.remaining)
    ? [
        compactRow(t, "receivable", [
          ["receivableTotal", receivable.total],
          ["paid", receivable.paid],
          ["outstanding", receivable.outstanding],
        ]),
      ]
    : []),
  ...notableRows(buildReceivableSummaryRows(receivable, t), t),
];

export const compactPayableRows = (
  payable: GarageCaseFinancialSummary["payable"],
  shown: GarageCaseShownTotal | undefined,
  t: TranslateFn,
): SummaryRow[] => [
  ...(!shown ||
  differs(payable.amount, shown.due) ||
  differs(payable.remaining, shown.remaining)
    ? [
        compactRow(t, "payable", [
          ["payableAmount", payable.amount],
          ["paidOut", payable.paidOut],
          ["payableRemaining", payable.remaining],
        ]),
      ]
    : []),
  ...notableRows(buildPayableSummaryRows(payable, t), t),
];
