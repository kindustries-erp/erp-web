import type { ComponentType } from "react";
import type { V2ErpResource } from "@/v2/shared/types";
import type { GoodsReceiptFormField } from "./domain/goodsReceipt";
import type { GoodsReceiptFormLine } from "./domain/goodsReceiptLine";
import type { ReceiptInvoiceApi } from "./domain/receiptInvoice";
import type { GoodsReceiptApi } from "./api/goodsReceiptApi.type";
import type { GoodsReceiptKeys } from "./api/goodsReceiptKeys";

/** Dữ liệu điền sẵn cho phiếu nhập mới khi lập từ một đơn mua */
export interface GoodsReceiptPrefill {
  sourceOrderId: string;
  /** Số đơn mua, hiển thị chỉ đọc trên phiếu */
  sourceOrderNo?: string;
  /** Tiền hàng đặt trên đơn và tiền hàng đã nhận ở các phiếu trước, theo giá đơn (không gồm dịch vụ) */
  orderGoodsAmount?: number;
  orderReceivedAmount?: number;
  /** Rỗng khi đơn mua chỉ gõ tên nhà cung cấp: người lập phiếu phải chọn trong danh mục */
  supplierId: string;
  supplierName: string;
  branchId: string;
  branchName: string;
  lines: GoodsReceiptFormLine[];
}

/** Nguồn đơn mua: module cung cấp cách tải đơn và chuyển thành dữ liệu điền sẵn */
export interface GoodsReceiptSourceOrderLoader {
  load: (orderId: string) => Promise<GoodsReceiptPrefill>;
  /** Tìm đơn mua có thể nhập kho (đã phát hành, chưa nhận đủ) cho ô chọn đơn mua */
  search: (term: string) => Promise<GoodsReceiptSourceOrderOption[]>;
}

/** Một lựa chọn trong ô chọn đơn mua */
export interface GoodsReceiptSourceOrderOption {
  id: string;
  orderNo: string;
  supplierName: string;
  totalAmount: number;
}

/** Ô chọn kho nhận hàng do module cung cấp */
export interface GoodsReceiptWarehouseFieldProps {
  value: string;
  /** Chi nhánh của phiếu; rỗng thì chọn được kho của mọi chi nhánh */
  branchId: string;
  viewing: boolean;
  onChange: (warehouseId: string) => void;
}

/** Khớp hóa đơn với phiếu nhập: API, quyền ghi và khóa của sổ khác cũng đổi theo */
export interface GoodsReceiptInvoiceMatching {
  api: ReceiptInvoiceApi;
  permissionCollection: V2ErpResource;
  relatedKeys?: readonly (readonly unknown[])[];
  /** Mở trang nhập kho điền sẵn từ một đơn mua còn chờ hàng */
  onReceiveOrder?: (orderId: string) => void;
}

/** Cấu hình để một module ghép core: API riêng, khóa cache, bảng, quyền và trường bắt buộc */
export interface GoodsReceiptModuleConfig {
  api: GoodsReceiptApi;
  keys: GoodsReceiptKeys;
  /** Id bảng để lưu cấu hình cột của người dùng */
  tableId: string;
  /** Tên collection để kiểm tra quyền (create/update/delete) */
  permissionCollection: V2ErpResource;
  /** Trường bắt buộc, theo thứ tự hiển thị trên form */
  requiredFields: readonly GoodsReceiptFormField[];
  /** Cột hiển thị theo từng chế độ xem hệ thống */
  viewVisibility: Record<string, Record<string, boolean>>;
  /** Có hay không hỗ trợ lập phiếu từ đơn mua (`?fromOrder=<id>`) */
  sourceOrder?: GoodsReceiptSourceOrderLoader;
  /** Hiện cột trạng thái hóa đơn trên từng dòng hàng */
  lineInvoice?: boolean;
  /** Họ theo dõi tồn theo kho thì khai báo ô chọn kho nhận hàng */
  WarehouseField?: ComponentType<GoodsReceiptWarehouseFieldProps>;
  /** Theo dõi hóa đơn của phiếu đã nhập kho; họ không hỗ trợ thì bỏ trống */
  invoiceMatching?: GoodsReceiptInvoiceMatching;
  /** Hóa đơn thay thế đang bù cho dòng không hóa đơn của phiếu; họ không hỗ trợ thì bỏ trống */
  invoiceOffsets?: (receiptId: string) => Promise<GoodsReceiptInvoiceOffset[]>;
}

/** Một hóa đơn đang bù cho một dòng không hóa đơn của phiếu nhập */
export interface GoodsReceiptInvoiceOffset {
  receiptLineId: string;
  qty: number;
  invoiceId: string;
  invoiceNo: string;
  invoiceDate: string;
  sellerName: string | null;
}
