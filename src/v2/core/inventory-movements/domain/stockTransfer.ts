import {
  createStockIssueLine,
  toStockVoucherDate,
  toStockVoucherFormLines,
  toStockVoucherPayloadLines,
  validateStockVoucherLines,
  type StockIssueFormLine,
  type StockVoucherLinesError,
  type StockVoucherPayloadLine,
} from "./stockIssue";
import { StockVoucherStatus, type StockVoucherDetail } from "./stockVoucher";

/** Phiếu điều chuyển kho: khác chi nhánh thì gửi rồi nhận, cùng chi nhánh ghi sổ một bước */
export interface StockTransferDetail extends StockVoucherDetail {
  toBranchId: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  crossBranch: boolean;
  sentAt: string | null;
  receivedAt: string | null;
}

export interface StockTransferFormValue {
  /** `yyyy-MM-dd` */
  voucherDate: string;
  branchId: string;
  toBranchId: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  remarks: string;
  lines: StockIssueFormLine[];
}

export interface StockTransferPayload {
  voucherDate: string;
  branchId: string;
  toBranchId: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  remarks?: string;
  lines: StockVoucherPayloadLine[];
}

export type StockTransferFormError =
  | "voucherDate"
  | "fromWarehouseId"
  | "toWarehouseId"
  | "sameWarehouse"
  | StockVoucherLinesError;

/** Hợp đồng ghi của phiếu điều chuyển; module cung cấp endpoint */
export interface StockTransferApi {
  create: (payload: StockTransferPayload) => Promise<StockTransferDetail>;
  update: (
    id: string,
    payload: StockTransferPayload,
  ) => Promise<StockTransferDetail>;
  /** Bên gửi giao hàng sang chi nhánh khác */
  send: (id: string) => Promise<StockTransferDetail>;
  /** Ghi sổ phiếu trong chi nhánh, hoặc bên nhận xác nhận đã nhận hàng */
  post: (id: string) => Promise<StockTransferDetail>;
  cancel: (id: string, reason?: string) => Promise<StockTransferDetail>;
  remove: (id: string) => Promise<void>;
}

export const emptyStockTransferForm = (
  today: string,
): StockTransferFormValue => ({
  voucherDate: today,
  branchId: "",
  toBranchId: "",
  fromWarehouseId: "",
  toWarehouseId: "",
  remarks: "",
  lines: [createStockIssueLine()],
});

export const toStockTransferForm = (
  detail: StockTransferDetail,
): StockTransferFormValue => ({
  voucherDate: toStockVoucherDate(detail.voucherDate),
  branchId: detail.branchId ?? "",
  toBranchId: detail.toBranchId,
  fromWarehouseId: detail.fromWarehouseId,
  toWarehouseId: detail.toWarehouseId,
  remarks: detail.remarks ?? "",
  lines: toStockVoucherFormLines(detail.lines),
});

/** Trả khóa lỗi đầu tiên của form, `null` khi hợp lệ */
export function validateStockTransferForm(
  form: StockTransferFormValue,
): StockTransferFormError | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.voucherDate)) return "voucherDate";
  if (!form.fromWarehouseId) return "fromWarehouseId";
  if (!form.toWarehouseId) return "toWarehouseId";
  if (form.fromWarehouseId === form.toWarehouseId) return "sameWarehouse";
  return validateStockVoucherLines(form.lines);
}

export const toStockTransferPayload = (
  form: StockTransferFormValue,
): StockTransferPayload => ({
  voucherDate: form.voucherDate,
  branchId: form.branchId,
  toBranchId: form.toBranchId,
  fromWarehouseId: form.fromWarehouseId,
  toWarehouseId: form.toWarehouseId,
  remarks: form.remarks.trim() || undefined,
  lines: toStockVoucherPayloadLines(form.lines),
});

export const isCrossBranchTransfer = (
  form: Pick<StockTransferFormValue, "branchId" | "toBranchId">,
): boolean => Boolean(form.toBranchId) && form.branchId !== form.toBranchId;

type TransferState = Pick<StockTransferDetail, "status" | "crossBranch">;

export const canEditStockTransfer = (transfer: TransferState): boolean =>
  transfer.status === StockVoucherStatus.DRAFT;

export const canCancelStockTransfer = (transfer: TransferState): boolean =>
  transfer.status === StockVoucherStatus.SENT ||
  transfer.status === StockVoucherStatus.POSTED;

/** Bước kế tiếp của phiếu: gửi hàng, xác nhận nhận hàng, hoặc ghi sổ thẳng */
export type StockTransferStep = "send" | "receive" | "post";

export function nextStockTransferStep(
  transfer: TransferState,
): StockTransferStep | null {
  if (transfer.status === StockVoucherStatus.SENT) return "receive";
  if (transfer.status !== StockVoucherStatus.DRAFT) return null;
  return transfer.crossBranch ? "send" : "post";
}
