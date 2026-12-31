import {
  EMPTY_SHEET_VIEW,
  applySheetView,
  sumSheetRows,
  type SheetGridBadge,
  type SheetGridColumn,
  type SheetGridTotal,
} from "@/v2/core/reconciliation";
import type {
  GarageReconComputed,
  GarageReconRecord,
  GarageReconSheetKey,
  GarageReconWebColumn,
  GarageReconWebView,
} from "./garageReconWeb.type";
import {
  isMatchedVerdict,
  isOpenVerdict,
  isReceivable,
} from "./garageReconWebCalc.rule";
import type { GarageReconUiState } from "./garageReconUi.type";

export type GarageReconVerdictFilter = "all" | "open" | "matched";

const PX_PER_CHAR = 7;
const CELL_PADDING = 18;
const MAX_WIDTH = 300;
/** Màn rộng ghim tới Kết luận; hẹp hơn chỉ ghim STT và mã để còn chỗ cho phần cuộn. */
const PINNED: Record<GarageReconSheetKey, { wide: number; narrow: number }> = {
  work: { wide: 5, narrow: 2 },
  info: { wide: 3, narrow: 2 },
  cash: { wide: 1, narrow: 1 },
  out: { wide: 1, narrow: 1 },
  in: { wide: 1, narrow: 1 },
  bank: { wide: 1, narrow: 1 },
};
/** Hẹp hơn độ rộng Excel để năm cột ghim không chiếm hết màn hình. */
const WIDTHS: Record<string, number> = {
  stt: 62,
  "work.category": 138,
  "work.party": 160,
  "work.verdict": 210,
};

export const toGridColumns = (
  sheet: GarageReconSheetKey,
  columns: GarageReconWebColumn[],
  wide: boolean,
  headerOf: (column: GarageReconWebColumn) => string,
): SheetGridColumn[] =>
  columns
    .filter((c) => !c.hidden)
    .map((c, i) => ({
      key: c.key,
      header: headerOf(c),
      width:
        WIDTHS[c.key] ??
        WIDTHS[`${sheet}.${c.key}`] ??
        Math.min(MAX_WIDTH, c.width * PX_PER_CHAR + CELL_PADDING),
      format: c.format,
      tone: c.tone,
      sum: c.sum,
      pinned: i < PINNED[sheet][wide ? "wide" : "narrow"],
    }));

/** Sheet người dùng được xem; không có quyền thì không hiện sheet trống. */
export const visibleSheets = ({ sheets, access }: GarageReconWebView) =>
  sheets.filter(({ key }) => {
    if (key === "out" || key === "in") return access.invoices;
    if (key === "bank") return access.bank || access.cash;
    return true;
  });

/** Hàng đang điền luôn giữ lại, để hàng vừa khớp không biến mất dưới tay người điền. */
export const filterByVerdict = (
  rows: GarageReconRecord[],
  filter: GarageReconVerdictFilter,
  hasDraft: (id: string) => boolean,
) =>
  filter === "all"
    ? rows
    : rows.filter(
        (r) =>
          hasDraft(r.id) ||
          (filter === "open" ? isOpenVerdict : isMatchedVerdict)(
            r.groupVerdict,
          ),
      );

/** Hàng của một sheet sau khi tìm, lọc và sắp xếp theo trang đang xem. */
export function shownRecords(
  sheet: GarageReconSheetKey,
  records: GarageReconRecord[],
  columns: SheetGridColumn[],
  ui: Pick<GarageReconUiState, "query" | "verdict" | "views">,
  hasDraft: (id: string) => boolean,
): GarageReconRecord[] {
  return applySheetView(
    sheet === "work" ? filterByVerdict(records, ui.verdict, hasDraft) : records,
    columns,
    ui.views[sheet] ?? EMPTY_SHEET_VIEW,
    ui.query,
  );
}

const CANCELLED = "Đã hủy";

/** Đối soát và Thu chi tách tổng thu, tổng chi; Thông tin phiếu không cộng phiếu đã hủy. */
export function sheetTotals(
  sheet: GarageReconSheetKey,
  rows: GarageReconRecord[],
  columns: SheetGridColumn[],
  labels: { in: string; out: string; all: string },
): SheetGridTotal[] {
  const total = (label: string, list: GarageReconRecord[]) => ({
    label,
    cells: sumSheetRows(list, columns),
  });
  const by = { work: "category", cash: "type" }[sheet as "work" | "cash"];
  if (by) {
    return [
      total(
        labels.in,
        rows.filter((r) => isReceivable(r.cells[by])),
      ),
      total(
        labels.out,
        rows.filter((r) => String(r.cells[by] ?? "").startsWith("Chi")),
      ),
    ];
  }
  return [
    total(
      labels.all,
      sheet === "info"
        ? rows.filter((r) => r.cells.status !== CANCELLED)
        : rows,
    ),
  ];
}

export const verdictBadge = (verdict: string): SheetGridBadge =>
  isMatchedVerdict(verdict)
    ? "success"
    : verdict.startsWith("Chưa có")
      ? "secondary"
      : "warning";

/** Ô mã chứng từ hoặc mã phiếu trỏ tới hàng nào ở sheet khác. */
export function linkTarget(
  computed: GarageReconComputed,
  key: string,
  value: string,
): { sheet: GarageReconSheetKey; rowId: string } | null {
  const targets: Record<string, [GarageReconSheetKey, string][]> = {
    caseCode: [["info", "caseCode"]],
    voucherCode: [["cash", "code"]],
    statementCode: [["bank", "code"]],
    invoiceCode: [
      ["out", "code"],
      ["in", "code"],
    ],
    usedBy: [["work", "caseCode"]],
  };
  for (const [sheet, field] of targets[key] ?? []) {
    const row = computed[sheet]?.find((r) => r.cells[field] === value);
    if (row) return { sheet, rowId: row.id };
  }
  return null;
}
