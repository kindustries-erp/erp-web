import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import { assetMoney, monthLabel } from "../../../domain/fixedAssets.rules";
import type {
  AssetClass,
  AssetExpenseRow,
  AssetReportRow,
  LedgerCheckRow,
} from "../../../domain/fixedAssets.types";
import type { AssetText } from "../../../hooks/useAssetText";

const amount = <T,>(
  key: string,
  label: string,
  read: (row: T) => number,
  warn = false,
): V2Column<T> => ({
  key,
  label,
  size: 140,
  align: TableColumnAlign.RIGHT,
  mobileSlot: "meta",
  accessor: read,
  summary: { variant: "amount", accessor: read },
  cell: (row) => (
    <V2Text
      as="span"
      className={cn(
        "tabular-nums",
        warn && read(row) !== 0 && "font-medium text-destructive",
      )}
    >
      {assetMoney(read(row))}
    </V2Text>
  ),
});

const branch = <T extends { branchName: string | null }>(
  a: AssetText,
): V2Column<T> => ({
  key: "branchName",
  label: a("fields.branchName"),
  size: 160,
  mobileSlot: "title",
  summary: { variant: "label", label: a("total") },
  cell: (row) => row.branchName ?? "—",
});

const assetClass = <T extends { assetClass: AssetClass }>(
  a: AssetText,
): V2Column<T> => ({
  key: "assetClass",
  label: a("fields.assetClass"),
  size: 150,
  mobileSlot: "subtitle",
  cell: (row) => a(`classes.${row.assetClass}`),
});

const book = <T extends { invoiceFlag: 0 | 1 }>(a: AssetText): V2Column<T> => ({
  key: "invoiceFlag",
  label: a("fields.invoiceFlag"),
  size: 130,
  mobileSlot: "meta",
  cell: (row) => a(`books.${row.invoiceFlag}`),
});

/** Giá gốc đầu kỳ, tăng, chuyển, giảm, cuối kỳ; sau đó hao mòn và phần còn lại. */
export const buildReportColumns = (
  a: AssetText,
): V2Column<AssetReportRow>[] => {
  const r = (key: string) => a(`report.columns.${key}`);
  return [
    branch(a),
    assetClass(a),
    book(a),
    amount("opening", r("opening"), (x) => x.opening.cost),
    amount("increase", r("increase"), (x) => x.increase.cost),
    amount("transferIn", r("transferIn"), (x) => x.transferIn.cost),
    amount("transferOut", r("transferOut"), (x) => x.transferOut.cost),
    amount("adjust", r("adjust"), (x) => x.adjust.cost),
    amount("decrease", r("decrease"), (x) => x.decrease.cost),
    amount("closing", r("closing"), (x) => x.closing.cost),
    amount("charge", r("charge"), (x) => x.charge),
    amount("accumulated", r("accumulated"), (x) => x.closing.accumulated),
    amount(
      "remaining",
      r("remaining"),
      (x) => x.closing.cost - x.closing.accumulated,
    ),
  ];
};

export interface ExpensePivotRow {
  key: string;
  branchName: string | null;
  assetClass: AssetClass;
  byMonth: Record<string, number>;
  total: number;
}

/** Mỗi chi nhánh và loại một dòng, mỗi tháng một cột. */
export const pivotExpenses = (rows: AssetExpenseRow[]): ExpensePivotRow[] => {
  const map = new Map<string, ExpensePivotRow>();
  for (const row of rows) {
    const key = `${row.branchId}-${row.assetClass}`;
    const found = map.get(key) ?? {
      key,
      branchName: row.branchName,
      assetClass: row.assetClass,
      byMonth: {},
      total: 0,
    };
    found.byMonth[row.period] = (found.byMonth[row.period] ?? 0) + row.amount;
    found.total += row.amount;
    map.set(key, found);
  }
  return [...map.values()];
};

export const buildExpenseColumns = (
  a: AssetText,
  months: string[],
): V2Column<ExpensePivotRow>[] => [
  branch(a),
  assetClass(a),
  ...months.map((m) =>
    amount<ExpensePivotRow>(m, monthLabel(m), (x) => x.byMonth[m] ?? 0),
  ),
  amount("total", a("total"), (x) => x.total),
];

export const buildLedgerColumns = (
  a: AssetText,
): V2Column<LedgerCheckRow>[] => {
  const r = (key: string) => a(`report.columns.${key}`);
  // Ba tài khoản khác bản chất nên không cộng tổng
  const plain = (
    key: "register" | "posted" | "pending" | "difference",
  ): V2Column<LedgerCheckRow> => ({
    ...amount<LedgerCheckRow>(key, r(key), (x) => x[key], key === "difference"),
    size: 185,
    summary: undefined,
  });
  return [
    {
      key: "account",
      label: r("account"),
      size: 110,
      mobileSlot: "subtitle",
      cell: (row) => row.account,
    },
    { ...branch<LedgerCheckRow>(a), summary: undefined },
    book(a),
    plain("register"),
    plain("posted"),
    plain("pending"),
    plain("difference"),
  ];
};
