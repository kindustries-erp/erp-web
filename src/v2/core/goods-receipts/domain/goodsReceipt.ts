import { todayIsoDate } from "@/v2/core/procurement";
import { V2DocumentStatus } from "@/v2/shared/types";
import { GOODS_RECEIPT_DEFAULT_UNIT } from "./goodsReceiptConstants";
import type { GoodsReceiptFormLine } from "./goodsReceiptLine";
import type { ReceiptLineInvoice } from "./receiptInvoice";

export const GoodsReceiptStatus = V2DocumentStatus;
export type GoodsReceiptStatus = V2DocumentStatus;
export type GoodsReceiptStatusType = V2DocumentStatus | `${V2DocumentStatus}`;

/** Dòng phiếu như API trả về */
export interface GoodsReceiptRecordLine extends ReceiptLineInvoice {
  id?: string;
  lineNo?: number;
  itemCode?: string | null;
  itemName: string;
  unit?: string | null;
  qtyReceived: number;
  unitCost?: number | null;
  amount?: number | null;
  notes?: string | null;
  hasInvoice?: boolean;
  sourceLineId?: string | null;
}

/** Phiếu nhập như API trả về; mỗi họ phiếu dùng chung kiểu này */
export interface GoodsReceiptRecord {
  id: string;
  receiptNo: string;
  receiptDate: string;
  supplierId?: string | null;
  supplierName?: string | null;
  branchId?: string | null;
  branchName?: string | null;
  /** Kho nhận hàng; trống là kho mặc định của chi nhánh */
  warehouseId?: string | null;
  totalAmount?: number | null;
  status?: string | null;
  paymentStatus?: string | null;
  remarks?: string | null;
  /** Id đơn mua nguồn (nếu phiếu nhập từ đơn mua) */
  sourceOrderId?: string | null;
  /** Số đơn mua nguồn (chỉ đọc) */
  sourceOrderNo?: string | null;
  /** Tiền hàng đặt trên đơn và đã nhập kho theo đơn (chỉ đọc); phiếu đã nhập kho thì gồm cả phiếu này */
  orderGoodsAmount?: number | null;
  orderReceivedAmount?: number | null;
  /** Đơn mua đã chọn nhà cung cấp từ danh mục */
  orderSupplierPicked?: boolean;
  /** Phiếu đã nhập kho còn hoàn nhập được (hàng chưa xuất/điều chỉnh); chỉ họ có kiểm tra này mới trả */
  reversible?: boolean;
  /** Lý do chưa hoàn nhập được */
  reverseBlockedReason?: string | null;
  lines?: GoodsReceiptRecordLine[];
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Giá trị form của phiếu nhập (chuỗi, phục vụ input) */
export interface GoodsReceiptFormValue {
  receiptNo: string;
  receiptDate: string;
  supplierId: string;
  supplierName: string;
  branchId: string;
  branchName: string;
  warehouseId: string;
  totalAmount: string;
  status: GoodsReceiptStatusType;
  paymentStatus: string;
  remarks: string;
  /** Id đơn mua nguồn; rỗng nếu không nhập từ đơn mua */
  sourceOrderId: string;
  /** Số đơn và tiền hàng của đơn mua nguồn: chỉ để hiển thị, không gửi API */
  sourceOrderNo: string;
  orderGoodsAmount: number | null;
  orderReceivedAmount: number;
  /** Nhà cung cấp lấy theo đơn mua nên không chọn trên phiếu */
  supplierFromOrder: boolean;
  lines: GoodsReceiptFormLine[];
}

/** Khóa của form dùng để báo lỗi bắt buộc theo trường */
export type GoodsReceiptFormField = keyof GoodsReceiptFormValue;

export const emptyGoodsReceiptForm = (): GoodsReceiptFormValue => ({
  receiptNo: "",
  receiptDate: todayIsoDate(),
  supplierId: "",
  supplierName: "",
  branchId: "",
  branchName: "",
  warehouseId: "",
  totalAmount: "0",
  status: GoodsReceiptStatus.DRAFT,
  paymentStatus: "UNPAID",
  remarks: "",
  sourceOrderId: "",
  sourceOrderNo: "",
  orderGoodsAmount: null,
  orderReceivedAmount: 0,
  supplierFromOrder: false,
  lines: [],
});

/** Đưa dữ liệu điền sẵn từ đơn mua vào form phiếu mới; tổng tiền tính theo các dòng */
export const applyGoodsReceiptPrefill = (
  form: GoodsReceiptFormValue,
  prefill: {
    sourceOrderId: string;
    sourceOrderNo?: string;
    orderGoodsAmount?: number;
    orderReceivedAmount?: number;
    supplierId: string;
    supplierName: string;
    branchId: string;
    branchName: string;
    lines: GoodsReceiptFormLine[];
  },
): GoodsReceiptFormValue => ({
  ...form,
  sourceOrderId: prefill.sourceOrderId,
  sourceOrderNo: prefill.sourceOrderNo ?? "",
  orderGoodsAmount: prefill.orderGoodsAmount ?? null,
  orderReceivedAmount: prefill.orderReceivedAmount ?? 0,
  supplierFromOrder: Boolean(prefill.supplierId),
  supplierId: prefill.supplierId,
  supplierName: prefill.supplierName,
  branchId: prefill.branchId,
  branchName: prefill.branchName,
  // Kho thuộc chi nhánh của đơn cũ nên chọn lại
  warehouseId: "",
  lines: prefill.lines,
  totalAmount: String(
    prefill.lines.reduce((sum, l) => sum + (Number(l.amount) || 0), 0),
  ),
});

/** Chuyển phiếu từ API sang giá trị form; dòng thiếu đơn vị dùng đơn vị mặc định */
export const toGoodsReceiptForm = (
  data: GoodsReceiptRecord,
): GoodsReceiptFormValue => ({
  receiptNo: data.receiptNo ?? "",
  receiptDate: data.receiptDate ? data.receiptDate.slice(0, 10) : "",
  supplierId: data.supplierId ?? "",
  supplierName: data.supplierName ?? "",
  branchId: data.branchId ?? "",
  branchName: data.branchName ?? "",
  warehouseId: data.warehouseId ?? "",
  totalAmount: data.totalAmount == null ? "" : String(data.totalAmount),
  status: (data.status as GoodsReceiptStatusType) || GoodsReceiptStatus.DRAFT,
  paymentStatus: data.paymentStatus || "UNPAID",
  remarks: data.remarks ?? "",
  sourceOrderId: data.sourceOrderId ?? "",
  sourceOrderNo: data.sourceOrderNo ?? "",
  orderGoodsAmount: data.orderGoodsAmount ?? null,
  orderReceivedAmount: data.orderReceivedAmount ?? 0,
  supplierFromOrder: data.orderSupplierPicked ?? false,
  lines:
    data.lines?.map((l) => ({
      id: l.id,
      itemCode: l.itemCode ?? "",
      itemName: l.itemName ?? "",
      unit: l.unit ?? GOODS_RECEIPT_DEFAULT_UNIT,
      qtyReceived: String(l.qtyReceived ?? 0),
      unitCost: String(l.unitCost ?? 0),
      amount: String(l.amount ?? 0),
      notes: l.notes ?? "",
      hasInvoice: l.hasInvoice,
      invoiceStatus: l.invoiceStatus,
      matchedQty: l.matchedQty,
      noInvoiceQty: l.noInvoiceQty,
      matchedInvoices: l.matchedInvoices,
      sourceLineId: l.sourceLineId ?? "",
    })) || [],
});

/** Bỏ đơn mua đã chọn: xóa NCC, chi nhánh, tổng và dòng lấy từ đơn đó */
export const clearGoodsReceiptSourceOrder = (
  form: GoodsReceiptFormValue,
): GoodsReceiptFormValue => ({
  ...form,
  sourceOrderId: "",
  sourceOrderNo: "",
  orderGoodsAmount: null,
  orderReceivedAmount: 0,
  supplierFromOrder: false,
  supplierId: "",
  supplierName: "",
  branchId: "",
  branchName: "",
  warehouseId: "",
  totalAmount: "0",
  lines: [],
});
