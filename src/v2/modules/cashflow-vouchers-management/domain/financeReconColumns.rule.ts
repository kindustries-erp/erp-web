import type {
  ReconciliationSheet,
  ReconciliationTranslate,
  SheetGridColumn,
} from "@/v2/core/reconciliation";
import type {
  FinanceReconSheetKey,
  FinanceReconView,
} from "./financeRecon.type";

type Column = Omit<SheetGridColumn, "header" | "hint"> & {
  /** Tên cột ở `page.columns.<tên>` khi khác `key`. */
  name?: string;
};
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
/** Mỗi sheet điền một cột Ghi chú; ghi chú riêng ẩn sẵn. */
const notes = [
  col("note", 200, "text", fill),
  col("memo", 160, "text", { ...fill, draftOnly: true, hiddenByDefault: true }),
];
const documents = [
  code(),
  col("date", 104, "date"),
  col("party", 240),
  money("total"),
  money("used"),
  money("left"),
  col("purpose", 250),
  col("classification", 150),
  col("usedBy", 260),
];

/** Sheet điền: thông tin gốc, rồi các cột điền liền nhau, rồi số tự tính. */
const COLUMNS: Record<FinanceReconSheetKey, Column[]> = {
  statement: [
    code(),
    col("date", 104, "date"),
    col("description", 300),
    ...flows,
    col("verdict", 168),
    col("invoice", 290, "text", fill),
    both("amount", fill),
    col("partner", 200, "text", fill),
    col("purpose", 260, "text", fill),
    col("branch", 140, "text", fill),
    ...notes,
    both("left"),
    col("classification", 150),
    col("account", 180),
  ],
  invoice: [
    code(),
    col("kind", 96),
    col("date", 104, "date"),
    col("party", 230),
    both("total"),
    col("verdict", 168),
    col("statement", 290, "text", fill),
    both("amount", fill),
    col("purpose", 270, "text", fill),
    ...notes,
    both("left"),
    col("classification", 150),
    col("description", 300, "text", { name: "flowDescription" }),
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
    columns: COLUMNS[key].map(({ name, ...c }) => ({
      ...c,
      header: k(`page.columns.${name ?? c.key}`),
      ...(c.tone === "fill" && { hint: k(`page.hints.${c.key}`) }),
    })),
  }));
