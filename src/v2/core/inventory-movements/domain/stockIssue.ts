import type { StockVoucherDetail } from "./stockVoucher";
import { StockVoucherStatus } from "./stockVoucher";

/** Lý do phiếu xuất sinh tự động còn ở nháp */
export const StockIssuePendingReason = {
  INSUFFICIENT_STOCK: "INSUFFICIENT_STOCK",
  ITEM_NOT_IN_CATALOG: "ITEM_NOT_IN_CATALOG",
} as const;

export interface StockIssueFormLine {
  clientKey: string;
  itemCode: string;
  itemName: string;
  unit: string;
  qty: string;
  notes: string;
  /** Giá vốn sổ kho tính lúc ghi sổ; chỉ để hiển thị, không gửi lên */
  unitCost?: number | null;
  amount?: number;
}

export interface StockIssueFormValue {
  /** `yyyy-MM-dd` */
  voucherDate: string;
  partnerName: string;
  remarks: string;
  lines: StockIssueFormLine[];
}

/** Thân request tạo hoặc sửa phiếu xuất nháp; đơn giá do sổ kho tính lúc ghi sổ nên không gửi */
export interface StockIssuePayload {
  voucherDate: string;
  partnerName?: string;
  remarks?: string;
  lines: {
    itemCode: string;
    itemName: string;
    unit?: string;
    qty: number;
    notes?: string;
  }[];
}

export type StockIssueFormError =
  | "voucherDate"
  | "lines"
  | "itemCode"
  | "itemName"
  | "qty";

export const STOCK_ISSUE_DEFAULT_UNIT = "Cái";

let clientKeySeq = 0;
export const createStockIssueLine = (): StockIssueFormLine => ({
  clientKey: `issue-line-${Date.now()}-${++clientKeySeq}`,
  itemCode: "",
  itemName: "",
  unit: STOCK_ISSUE_DEFAULT_UNIT,
  qty: "1",
  notes: "",
});

export const emptyStockIssueForm = (today: string): StockIssueFormValue => ({
  voucherDate: today,
  partnerName: "",
  remarks: "",
  lines: [createStockIssueLine()],
});

/** Ngày phiếu `yyyy-MM-dd` theo giờ máy người dùng: máy chủ trả mốc UTC nên cắt chuỗi sẽ lùi ngày với phiếu tạo trước 07:00 */
const toIssueDate = (value: unknown): string => {
  const raw = String(value ?? "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("sv-SE");
};

export const toStockIssueForm = (
  detail: StockVoucherDetail,
): StockIssueFormValue => ({
  voucherDate: toIssueDate(detail.voucherDate),
  partnerName: detail.partnerName ?? "",
  remarks: detail.remarks ?? "",
  lines: detail.lines.map((line) => ({
    clientKey: line.id,
    itemCode: line.itemCode,
    itemName: line.itemName,
    unit: line.unit ?? "",
    qty: String(line.qty),
    notes: line.notes ?? "",
    unitCost: line.unitCost,
    amount: line.amount,
  })),
});

/** Trả khóa lỗi đầu tiên của form, `null` khi hợp lệ */
export function validateStockIssueForm(
  form: StockIssueFormValue,
): StockIssueFormError | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.voucherDate)) return "voucherDate";
  if (!form.lines.length) return "lines";
  for (const line of form.lines) {
    if (!line.itemCode.trim()) return "itemCode";
    if (!line.itemName.trim()) return "itemName";
    if (!(Number(line.qty) > 0)) return "qty";
  }
  return null;
}

export const toStockIssuePayload = (
  form: StockIssueFormValue,
): StockIssuePayload => ({
  voucherDate: form.voucherDate,
  partnerName: form.partnerName.trim() || undefined,
  remarks: form.remarks.trim() || undefined,
  lines: form.lines.map((line) => ({
    itemCode: line.itemCode.trim(),
    itemName: line.itemName.trim(),
    unit: line.unit.trim() || undefined,
    qty: Number(line.qty),
    notes: line.notes.trim() || undefined,
  })),
});

type IssueState = Pick<StockVoucherDetail, "status" | "sourceId">;

/** Phiếu sinh từ chứng từ khác (phiếu dịch vụ): dòng hàng do chứng từ đó quyết định */
export const isStockIssueFromSource = (issue: Pick<IssueState, "sourceId">) =>
  Boolean(issue.sourceId);

export const canEditStockIssue = (issue: IssueState) =>
  issue.status === StockVoucherStatus.DRAFT && !isStockIssueFromSource(issue);

export const canPostStockIssue = (issue: IssueState) =>
  issue.status === StockVoucherStatus.DRAFT;

/** Phiếu có nguồn không hủy hay xóa tay: lần khớp sau của chứng từ nguồn sẽ sinh lại và trừ kho lần nữa */
export const canCancelStockIssue = (issue: IssueState) =>
  issue.status === StockVoucherStatus.POSTED && !isStockIssueFromSource(issue);

export const canDeleteStockIssue = (issue: IssueState) =>
  issue.status === StockVoucherStatus.DRAFT && !isStockIssueFromSource(issue);

/** Hợp đồng ghi của phiếu xuất kho; module cung cấp endpoint */
export interface StockIssueApi {
  create: (payload: StockIssuePayload) => Promise<StockVoucherDetail>;
  update: (
    id: string,
    payload: StockIssuePayload,
  ) => Promise<StockVoucherDetail>;
  post: (id: string) => Promise<StockVoucherDetail>;
  cancel: (id: string, reason?: string) => Promise<StockVoucherDetail>;
  remove: (id: string) => Promise<void>;
}
