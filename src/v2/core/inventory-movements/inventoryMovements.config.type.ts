import type { LucideIcon } from "lucide-react";
import type { V2ErpResource } from "@/v2/shared/types";
import type { InventoryMovementsApi } from "./api/inventoryMovementsApi.type";
import type { InventoryMovementsKeys } from "./api/inventoryMovementsKeys";
import type { StockIssueApi } from "./domain/stockIssue";
import type { StockTransferApi } from "./domain/stockTransfer";
import type { StockWarehouseApi } from "./domain/stockWarehouse";
import type { StockVoucherTypeCode } from "./domain/stockVoucher";

/** Một loại chứng từ kho mà module khai báo (hiển thị ở cột Loại và thanh tab) */
export interface StockVoucherTypeConfig {
  code: StockVoucherTypeCode;
  /** Khóa i18n của nhãn loại, ví dụ `v2.<module>.types.issue` */
  labelKey: string;
  labelFallback: string;
  /** Chiều di chuyển kho chính của loại này, dùng chọn màu nhãn */
  direction: "IN" | "OUT" | "ADJUST" | "TRANSFER";
  /** Icon hiển thị ở tab loại khi tab đang chọn */
  icon?: LucideIcon;
}

/** Phần ghi của phiếu xuất kho: module khai báo thì loại phiếu này mở drawer tạo, sửa, ghi sổ, hủy */
export interface StockIssueModuleConfig {
  /** Mã loại phiếu xuất trong `voucherTypes` */
  typeCode: StockVoucherTypeCode;
  api: StockIssueApi;
  /** Resource RBAC của phiếu xuất */
  permissionCollection: V2ErpResource;
}

/** Danh mục kho của họ; khai báo thì phiếu có ô chọn kho và tồn xem được theo kho */
export interface StockWarehouseModuleConfig {
  api: StockWarehouseApi;
  tableId: string;
  permissionCollection: V2ErpResource;
}

/** Phiếu điều chuyển giữa các kho: module khai báo thì có drawer tạo, gửi, nhận, hủy */
export interface StockTransferModuleConfig {
  typeCode: StockVoucherTypeCode;
  api: StockTransferApi;
  permissionCollection: V2ErpResource;
}

/** Cấu hình để một module ghép core: API riêng, khóa cache, bảng, quyền và danh sách loại phiếu */
export interface InventoryMovementsModuleConfig {
  api: InventoryMovementsApi;
  keys: InventoryMovementsKeys;
  voucherTableId: string;
  balanceTableId: string;
  voucherTypes: readonly StockVoucherTypeConfig[];
  issue?: StockIssueModuleConfig;
  warehouses?: StockWarehouseModuleConfig;
  transfer?: StockTransferModuleConfig;
  /** Loại chứng từ ghi trong thẻ kho → mã loại phiếu, để bấm số phiếu trên thẻ kho mở đúng phiếu */
  ledgerDocumentTypes?: Record<string, StockVoucherTypeCode>;
  /** Cột hiển thị theo từng chế độ xem hệ thống của bảng chứng từ */
  voucherViewVisibility: Record<string, Record<string, boolean>>;
  /** Cột hiển thị theo từng chế độ xem hệ thống của bảng tồn kho */
  balanceViewVisibility: Record<string, Record<string, boolean>>;
}
