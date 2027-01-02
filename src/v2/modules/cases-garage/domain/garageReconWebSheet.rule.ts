import {
  EMPTY_SHEET_VIEW,
  applySheetView,
  newestFirst,
  sumSheetRows,
  type ReconciliationDocumentScope,
  type SheetGridBadge,
  type SheetGridColumn,
  type SheetGridFlow,
  type SheetGridTotal,
} from "@/v2/core/reconciliation";
import {
  GARAGE_RECON_DRAFT_KEYS,
  GARAGE_RECON_IDENTITY_KEYS,
  GARAGE_RECON_MEMO_KEY,
} from "./garageReconWeb.type";
import type {
  GarageReconComputed,
  GarageReconRecord,
  GarageReconSheetKey,
  GarageReconUiState,
  GarageReconWebColumn,
  GarageReconWebView,
} from "./garageReconWeb.type";
import { isMatchedVerdict, isOpenVerdict } from "./garageReconWebCalc.rule";
import {
  flowKey,
  flowOf,
  splitFlowColumns,
  type GarageReconFlowColumn,
} from "./garageReconWebFlow.rule";

/** Kết luận lọc được ở sheet Đối soát. */
export const GARAGE_RECON_VERDICTS = ["all", "open", "matched"];

const PX_PER_CHAR = 7;
const CELL_PADDING = 18;
const MAX_WIDTH = 300;
const HEADER_PADDING = 44;
/** STT và mã phiếu đứng yên; người dùng đổi được trên lưới. */
const PINNED: Record<GarageReconSheetKey, number> = {
  work: 2,
  info: 2,
  cash: 1,
  out: 1,
  in: 1,
  bank: 1,
};
const WIDTHS: Record<string, number> = {
  stt: 76,
  // Hàng tổng ghi cả tiền thu lẫn tiền chi trong một ô.
  "work.cash": 212,
  "work.statement": 212,
  "work.invoice": 212,
  "work.category": 138,
  "work.party": 160,
  "work.verdict": 210,
};

const FILL_KEYS = new Set<string>([
  ...GARAGE_RECON_IDENTITY_KEYS,
  ...GARAGE_RECON_DRAFT_KEYS,
]);

/**
 * Sheet Đối soát: các cột điền được đứng liền nhau sau STT, cột tính đứng sau. Mã thu chi trong file Excel là ô điền
 * nhưng trên web chỉ xem nên nằm ở khu vực tính.
 */
function arrangeByZone(
  sheet: GarageReconSheetKey,
  columns: GarageReconFlowColumn[],
): GarageReconFlowColumn[] {
  if (sheet !== "work") return columns;
  const fills = columns.filter((c) => FILL_KEYS.has(c.key));
  const [first, ...rest] = columns.filter((c) => !FILL_KEYS.has(c.key));
  const memo = (c: GarageReconFlowColumn) =>
    Number(c.key === GARAGE_RECON_MEMO_KEY);
  return [
    first,
    ...fills
      .sort((a, b) => memo(a) - memo(b))
      .map((c) => ({ ...c, tone: "fill" as const })),
    ...rest.map((c) =>
      c.tone === "fill" ? { ...c, tone: "calc" as const } : c,
    ),
  ].filter(Boolean);
}

export const toGridColumns = (
  sheet: GarageReconSheetKey,
  columns: GarageReconWebColumn[],
  headerOf: (column: GarageReconFlowColumn) => string,
  hintOf: (key: string) => string = () => "",
): SheetGridColumn[] =>
  arrangeByZone(
    sheet,
    splitFlowColumns(sheet, columns).filter((c) => !c.hidden),
  ).map((c, i) => ({
    key: c.key,
    header: headerOf(c),
    width:
      WIDTHS[c.key] ??
      WIDTHS[`${sheet}.${c.key}`] ??
      Math.max(
        Math.min(MAX_WIDTH, c.width * PX_PER_CHAR + CELL_PADDING),
        // Đủ chỗ cho tên cột và nút lọc.
        headerOf(c).length * PX_PER_CHAR + HEADER_PADDING,
      ),
    format: c.format,
    tone: c.tone,
    sum: c.sum,
    flow: c.flow,
    signed: c.signed,
    required: i === 0 || c.key === "caseCode",
    pinned: i < PINNED[sheet],
    ...(c.tone === "fill" && { hint: hintOf(c.key) }),
    ...(c.key === GARAGE_RECON_MEMO_KEY && {
      draftOnly: true,
      hiddenByDefault: true,
    }),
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
  filter: string,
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
  ui: Pick<GarageReconUiState, "query" | "verdict" | "views"> & {
    edited?: boolean;
  },
  hasDraft: (id: string) => boolean,
  /** Hàng vừa điền hoặc vừa thêm: ở lại tới khi đổi bộ lọc. */
  isKept: (id: string) => boolean = () => false,
): GarageReconRecord[] {
  const isOpen = (id: string) => hasDraft(id) || isKept(id);
  const pool =
    sheet !== "work"
      ? records
      : ui.edited
        ? records.filter((r) => isOpen(r.id))
        : filterByVerdict(records, ui.verdict, isOpen);
  return applySheetView(
    pool,
    columns,
    ui.views[sheet] ?? EMPTY_SHEET_VIEW,
    ui.query,
    (r) => isKept(r.id),
  );
}

const CANCELLED = "Đã hủy";

/** Một hàng tổng. Cột chứa cả thu lẫn chi ghi hai số, không cộng lẫn; Thông tin phiếu không cộng phiếu đã hủy. */
export function sheetTotals(
  sheet: GarageReconSheetKey,
  rows: GarageReconRecord[],
  columns: SheetGridColumn[],
  label: string,
): SheetGridTotal[] {
  if (!flowKey(sheet)) {
    const counted =
      sheet === "info"
        ? rows.filter((r) => r.cells.status !== CANCELLED)
        : rows;
    return [{ label, cells: sumSheetRows(counted, columns) }];
  }
  const sumOf = (flow: SheetGridFlow) =>
    sumSheetRows(
      rows.filter((r) => flowOf(sheet, r.cells) === flow),
      columns,
    );
  const totals = { in: sumOf("in"), out: sumOf("out") };
  const cells: SheetGridTotal["cells"] = {};
  for (const { key, sum, flow, signed } of columns) {
    if (!sum) continue;
    if (signed) {
      cells[key] = totals.in[key] + totals.out[key];
      continue;
    }
    cells[key] = flow
      ? totals[flow][key]
      : { in: totals.in[key], out: totals.out[key] };
  }
  return [{ label, cells }];
}

export const verdictBadge = (verdict: string): SheetGridBadge =>
  isMatchedVerdict(verdict)
    ? "success"
    : verdict.startsWith("Chưa có")
      ? "secondary"
      : "warning";

const LINK_TARGETS: Record<string, [GarageReconSheetKey, string][]> = {
  caseCode: [["info", "caseCode"]],
  voucherCode: [["cash", "code"]],
  statementCode: [["bank", "code"]],
  invoiceCode: [
    ["out", "code"],
    ["in", "code"],
  ],
  usedBy: [["work", "caseCode"]],
};

/** Bảng tra mã ra hàng, dựng một lần cho mỗi bộ số liệu: lưới hỏi lại ở từng ô khi cuộn. */
const indexes = new WeakMap<GarageReconRecord[], Map<unknown, string>>();
const indexOf = (rows: GarageReconRecord[], field: string) => {
  const known = indexes.get(rows);
  if (known) return known;
  const index = new Map<unknown, string>();
  for (const { id, cells } of rows) {
    if (!index.has(cells[field])) index.set(cells[field], id);
  }
  indexes.set(rows, index);
  return index;
};

/** Ô mã chứng từ hoặc mã phiếu trỏ tới hàng nào ở sheet khác. */
export function linkTarget(
  computed: GarageReconComputed,
  key: string,
  value: string,
): { sheet: GarageReconSheetKey; rowId: string } | null {
  // "Đang dùng ở" có thể kèm phiếu ngoài kỳ; phiếu trong kỳ luôn đứng đầu.
  const code = key === "usedBy" ? value.split(", ")[0] : value;
  for (const [sheet, field] of LINK_TARGETS[key] ?? []) {
    const rowId = indexOf(computed[sheet] ?? [], field).get(code);
    if (rowId !== undefined) return { sheet, rowId };
  }
  return null;
}

const DOCUMENT_SHEETS: GarageReconSheetKey[] = ["out", "in", "bank"];

/** Hóa đơn và sao kê xếp mới nhất trước; các sheet khác theo thứ tự phiếu. */
export const newestDocuments = (
  computed: GarageReconComputed,
): GarageReconComputed => ({
  ...computed,
  ...Object.fromEntries(
    DOCUMENT_SHEETS.flatMap((sheet) => {
      const rows = computed[sheet];
      return rows
        ? [
            [
              sheet,
              newestFirst(
                rows,
                (r) => r.cells.date,
                (r) => r.cells.code,
              ),
            ],
          ]
        : [];
    }),
  ),
});

/** Sheet có chứng từ ngoài kỳ nên chọn được Cả năm hay Trong kỳ. */
export const hasDocumentScope = (
  { dateFrom, dateTo, documents }: GarageReconWebView,
  sheet: GarageReconSheetKey,
) =>
  Boolean(dateFrom && dateTo && documents) && DOCUMENT_SHEETS.includes(sheet);

/** Hàng của ba sheet chứng từ theo phạm vi đang chọn. */
export const scopeDocuments = (
  view: GarageReconWebView,
  sheet: GarageReconSheetKey,
  rows: GarageReconRecord[],
  scope: ReconciliationDocumentScope,
) =>
  scope === "year" || !hasDocumentScope(view, sheet)
    ? rows
    : rows.filter(({ cells }) => {
        const date = String(cells.date ?? "").slice(0, 10);
        return date >= view.dateFrom! && date <= view.dateTo!;
      });
