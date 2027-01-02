import type {
  ReconciliationSheet,
  ReconciliationTranslate,
  SheetGridColumn,
} from "@/v2/core/reconciliation";
import type {
  FinanceReconSheetKey,
  FinanceReconView,
} from "./financeRecon.type";

type Column = Omit<SheetGridColumn, "header">;
const col = (
  key: string,
  width: number,
  format: SheetGridColumn["format"] = "text",
  over: Partial<Column> = {},
): Column => ({ key, width, format, ...over });
const money = (key: string, over: Partial<Column> = {}) =>
  col(key, 130, "money", { sum: true, ...over });
/** Cột cộng cả thu lẫn chi: hàng tổng ghi hai số nên rộng hơn. */
const both = (key: string, over: Partial<Column> = {}) =>
  money(key, { width: 240, ...over });
const fill = { tone: "fill" } as const;
const code = (key = "code") =>
  col(key, 150, "text", { pinned: true, required: true });
const flows = [
  money("moneyIn", { flow: "in" }),
  money("moneyOut", { flow: "out" }),
];
const documents = [
  code(),
  col("date", 104, "date"),
  col("party", 240),
  money("total"),
  money("used"),
  money("left"),
  col("usedBy", 260),
];

const COLUMNS: Record<FinanceReconSheetKey, Column[]> = {
  statement: [
    code(),
    col("verdict", 168),
    col("date", 104, "date"),
    col("description", 300),
    ...flows,
    col("invoice", 290, "text", fill),
    both("amount", fill),
    both("left"),
    col("partner", 200, "text", fill),
    col("purpose", 190, "text", fill),
    col("branch", 140, "text", fill),
    col("note", 180, "text", fill),
    col("pairNote", 160, "text", fill),
    col("memo", 160, "text", fill),
    col("account", 180),
    col("classification", 150),
  ],
  invoice: [
    code(),
    col("verdict", 168),
    col("kind", 96),
    col("date", 104, "date"),
    col("party", 230),
    both("total"),
    col("statement", 290, "text", fill),
    both("amount", fill),
    both("left"),
    col("description", 300),
    col("pairNote", 160, "text", fill),
    col("memo", 160, "text", fill),
    both("elsewhere"),
  ],
  out: documents,
  in: documents,
  bank: [
    code(),
    col("date", 104, "date"),
    col("description", 320),
    ...flows,
    both("used"),
    both("left"),
    col("usedBy", 260),
    col("account", 180),
  ],
};

const SHEETS = Object.keys(COLUMNS) as FinanceReconSheetKey[];

export const financeReconSheets = (
  sourceType: FinanceReconView["sourceType"],
  k: ReconciliationTranslate,
): ReconciliationSheet<FinanceReconSheetKey>[] =>
  SHEETS.map((key) => ({
    key,
    label: k(`page.sheets.${sourceType}.${key}`),
    columns: COLUMNS[key].map((c) => ({
      ...c,
      header: k(`page.columns.${c.key}`),
    })),
  }));
