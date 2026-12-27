import type { V2ComboSeries, V2RankedBarItem } from "@/v2/shared/components";
import type {
  CashflowMonthFlow,
  CashflowOverviewAccount,
  CashflowPurposeAmount,
  CashflowTopPayment,
} from "../types/cashflowOverview.types";

interface FlowPair {
  in: string;
  out: string;
}

/** Hai cột mỗi tháng: tiền vào trước, tiền ra sau. */
export const buildFlowMonthSeries = (
  months: CashflowMonthFlow[],
  labels: FlowPair,
  colors: FlowPair,
): V2ComboSeries[] => [
  {
    key: "IN",
    type: "bar",
    label: labels.in,
    color: colors.in,
    data: months.map((m) => m.cashIn),
  },
  {
    key: "OUT",
    type: "bar",
    label: labels.out,
    color: colors.out,
    data: months.map((m) => m.cashOut),
  },
];

/** Dòng chưa phân loại để màu xám; bấm vào lọc đúng các giao dịch chưa có mục đích. */
export const buildPurposeItems = (
  rows: CashflowPurposeAmount[],
  labelOf: (purpose: string | null) => string,
  onOpen: (purpose: string | null) => void,
): V2RankedBarItem[] =>
  rows.map(({ purpose, amount }) => ({
    key: purpose ?? "unclassified",
    label: labelOf(purpose),
    value: amount,
    muted: !purpose,
    onSelect: () => onOpen(purpose),
  }));

/** Tài khoản không có số dư thì bỏ để danh sách gọn. */
export const buildAccountItems = (
  accounts: CashflowOverviewAccount[],
  onOpen: (account: CashflowOverviewAccount) => void,
): V2RankedBarItem[] =>
  accounts
    .filter((account) => account.balance !== 0)
    .map((account) => ({
      key: account.id,
      label: account.name || account.accountNumber || account.id,
      description: account.name
        ? (account.accountNumber ?? undefined)
        : undefined,
      value: account.balance,
      onSelect: () => onOpen(account),
    }));

export const buildTopPaymentItems = (
  payments: CashflowTopPayment[],
  unnamed: string,
  onOpen: (id: string) => void,
): V2RankedBarItem[] =>
  payments.map((payment) => ({
    key: payment.id,
    label: payment.partnerName || payment.description || unnamed,
    description: [
      `${payment.date.slice(8, 10)}/${payment.date.slice(5, 7)}`,
      payment.partnerName ? payment.description : null,
    ]
      .filter(Boolean)
      .join(" · "),
    value: payment.amount,
    onSelect: () => onOpen(payment.id),
  }));

/** Tỷ lệ phần trăm số tiền chưa gắn danh mục, làm tròn; không có tiền thì 0. */
export const unlinkedPercent = (summary: {
  cashIn: number;
  cashOut: number;
  unlinked: number;
}): number => {
  const total = summary.cashIn + summary.cashOut;
  return total > 0 ? Math.round((summary.unlinked / total) * 100) : 0;
};
