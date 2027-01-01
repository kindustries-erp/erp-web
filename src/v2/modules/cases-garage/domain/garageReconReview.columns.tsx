import type {
  ReconciliationReviewRow,
  ReconciliationReviewView,
} from "@/v2/core/reconciliation";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";

type Translate = (key: string, options?: Record<string, unknown>) => string;

/** Ô tiền: hiện có dấu phân cách hàng nghìn. */
const MONEY_CELLS = new Set(["amount", "debtAmount"]);

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Ô của dòng file: tiền định dạng, ngày ISO thành dd/MM/yyyy, rỗng thành "". */
export function formatGarageReconCell(
  key: string,
  value: string | number | null | undefined,
): string {
  if (value === null || value === undefined || value === "") return "";
  if (MONEY_CELLS.has(key) && !Number.isNaN(Number(value))) {
    return formatAmount(Number(value));
  }
  const day = key === "date" ? ISO_DAY.exec(String(value)) : null;
  return day ? `${day[3]}/${day[2]}/${day[1]}` : String(value);
}

/** Hóa đơn của dòng sheet Hóa đơn: "Ra · 1C26TAA 123 · MST". */
const invoiceOf = (row: ReconciliationReviewRow) =>
  [
    row.cells.direction,
    [row.cells.serialNo, row.cells.invoiceNo].filter(Boolean).join(" "),
    row.cells.sellerTaxCode,
  ]
    .filter(Boolean)
    .join(" · ");

/** Cột nghiệp vụ của dòng file đối chiếu PDV, chen giữa Trạng thái và Thông báo. */
export function buildGarageReconReviewColumns(
  label: (key: string) => string,
): V2Column<ReconciliationReviewRow>[] {
  const col = (
    key: string,
    size: number,
    extra: Partial<V2Column<ReconciliationReviewRow>> = {},
  ): V2Column<ReconciliationReviewRow> => ({
    key,
    label: label(key),
    size,
    accessor: (row) => row.cells[key] ?? null,
    cell: (row) => formatGarageReconCell(key, row.cells[key]),
    ...extra,
  });
  return [
    col("category", 150),
    col("debtAmount", 140, { align: TableColumnAlign.RIGHT }),
    col("voucherCode", 150, { mobileSlot: "title" }),
    col("date", 100),
    col("amount", 130, { align: TableColumnAlign.RIGHT, mobileSlot: "meta" }),
    col("method", 130),
    col("managementCode", 150),
    col("invoice", 220, {
      accessor: invoiceOf,
      cell: invoiceOf,
    }),
    col("note", 200),
    // Chỉ file tải từ bản cũ có các cột này.
    col("type", 70),
    col("payer", 80),
    col("content", 180),
    col("status", 120),
  ];
}

/** Cột và cách hiện ô của drawer xem trước đối chiếu PDV. */
export function buildGarageReconReviewView(
  t: Translate,
  scope: string,
): ReconciliationReviewView {
  const label = (key: string) =>
    t(`${scope}.review.cells.${key}`, { defaultValue: key });
  return {
    rowColumns: buildGarageReconReviewColumns(label),
    messagesFirst: true,
    cellLabel: label,
    // Rỗng trả null để chi tiết dòng hiện chữ "(trống)".
    formatCell: (key, value) => formatGarageReconCell(key, value) || null,
    sheetLabel: (sheet) =>
      t(`${scope}.review.sheets.${sheet}`, { defaultValue: sheet }),
    hiddenCells: ["rowKey"],
  };
}
