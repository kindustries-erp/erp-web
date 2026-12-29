import {
  ArrowLeftRight,
  PackageMinus,
  PackagePlus,
  ArrowDownToLine,
  SlidersHorizontal,
} from "lucide-react";
import {
  createInventoryMovementsKeys,
  stockBalanceViewVisibility,
  stockVoucherViewVisibility,
} from "@/v2/core/inventory-movements";
import type {
  InventoryMovementsModuleConfig,
  StockIssueModuleConfig,
  StockTransferModuleConfig,
  StockVoucherTypeConfig,
  StockWarehouseModuleConfig,
} from "@/v2/core/inventory-movements";
import { V2ErpResource } from "@/v2/shared/types";
import {
  garageInvoiceItemLinkApi,
  garageInvoiceStockApi,
} from "./api/garageInvoiceStockApi";
import { garageStockApi } from "./api/garageStockApi";
import { garageStockIssueApi } from "./api/garageStockIssueApi";
import { garageStockTransferApi } from "./api/garageStockTransferApi";
import { garageWarehouseApi } from "./api/garageWarehouseApi";

/** Mã loại phiếu mua hàng: mở drawer đầy đủ của core goods-receipts, không phải drawer chỉ đọc */
export const GARAGE_PURCHASE_RECEIPT_TYPE = "PURCHASE_RECEIPT";

/** Mã loại phiếu xuất: mở drawer phiếu xuất của core (tạo, sửa nháp, ghi sổ, hủy) */
export const GARAGE_ISSUE_TYPE = "ISSUE";

/** Mã loại phiếu điều chuyển: mở drawer điều chuyển của core (gửi, nhận, ghi sổ, hủy) */
export const GARAGE_TRANSFER_TYPE = "TRANSFER";

export const garageVoucherTypes: readonly StockVoucherTypeConfig[] = [
  {
    code: GARAGE_PURCHASE_RECEIPT_TYPE,
    labelKey: "v2.garageStockVouchers.types.purchaseReceipt",
    labelFallback: "Nhập mua hàng",
    direction: "IN",
    icon: PackagePlus,
  },
  {
    code: "OTHER_RECEIPT",
    labelKey: "v2.garageStockVouchers.types.otherReceipt",
    labelFallback: "Nhập khác",
    direction: "IN",
    icon: ArrowDownToLine,
  },
  {
    code: GARAGE_ISSUE_TYPE,
    labelKey: "v2.garageStockVouchers.types.issue",
    labelFallback: "Xuất kho",
    direction: "OUT",
    icon: PackageMinus,
  },
  {
    code: "ADJUSTMENT",
    labelKey: "v2.garageStockVouchers.types.adjustment",
    labelFallback: "Điều chỉnh",
    direction: "ADJUST",
    icon: SlidersHorizontal,
  },
  {
    code: GARAGE_TRANSFER_TYPE,
    labelKey: "v2.garageStockVouchers.types.transfer",
    labelFallback: "Điều chuyển",
    direction: "TRANSFER",
    icon: ArrowLeftRight,
  },
];

const garageStockIssue: StockIssueModuleConfig = {
  typeCode: GARAGE_ISSUE_TYPE,
  api: garageStockIssueApi,
  permissionCollection: V2ErpResource.GARAGE_STOCK_ISSUES,
};

const garageWarehouses: StockWarehouseModuleConfig = {
  api: garageWarehouseApi,
  tableId: "warehouses-garage-table",
  permissionCollection: V2ErpResource.GARAGE_WAREHOUSES,
};

const garageStockTransfer: StockTransferModuleConfig = {
  typeCode: GARAGE_TRANSFER_TYPE,
  api: garageStockTransferApi,
  permissionCollection: V2ErpResource.GARAGE_STOCK_TRANSFERS,
};

/** Cấu hình ghép core cho chứng từ kho và tồn kho Garage */
export const inventoryMovementsGarageConfig: InventoryMovementsModuleConfig = {
  api: garageStockApi,
  keys: createInventoryMovementsKeys(["v2-garage-stock"]),
  voucherTableId: "inventory-movements-vouchers-garage-table",
  balanceTableId: "inventory-movements-balances-garage-table",
  voucherTypes: garageVoucherTypes,
  issue: garageStockIssue,
  warehouses: garageWarehouses,
  transfer: garageStockTransfer,
  ledgerDocumentTypes: {
    GOODS_RECEIPT_GARAGE: GARAGE_PURCHASE_RECEIPT_TYPE,
    GARAGE_STOCK_RECEIPT: "OTHER_RECEIPT",
    GARAGE_STOCK_ISSUE: GARAGE_ISSUE_TYPE,
    GARAGE_STOCK_ADJUSTMENT: "ADJUSTMENT",
    GARAGE_STOCK_TRANSFER: GARAGE_TRANSFER_TYPE,
  },
  voucherViewVisibility: stockVoucherViewVisibility,
  balanceViewVisibility: stockBalanceViewVisibility,
};

/** Cấu hình cho drawer phiếu xuất kho (phần `issue` chắc chắn có) */
export const garageStockIssueConfig = {
  ...inventoryMovementsGarageConfig,
  issue: garageStockIssue,
};

/** Cấu hình cho drawer phiếu điều chuyển kho */
export const garageStockTransferConfig = {
  ...inventoryMovementsGarageConfig,
  transfer: garageStockTransfer,
  warehouses: garageWarehouses,
};

/** Cấu hình sổ kho hóa đơn Garage: cùng core, khác endpoint đọc sổ, khóa cache và bảng */
export const garageInvoiceStockConfig: InventoryMovementsModuleConfig = {
  ...inventoryMovementsGarageConfig,
  api: garageInvoiceStockApi,
  keys: createInventoryMovementsKeys(["v2-garage-invoice-stock"]),
  balanceTableId: "inventory-movements-invoice-balances-garage-table",
  issue: undefined,
  // Kho hóa đơn không chia theo kho hàng
  warehouses: undefined,
  transfer: undefined,
  ledgerDocumentTypes: undefined,
};

/** Bảng và API ghép dòng hóa đơn với mã hàng */
export const garageInvoiceItemLinks = {
  api: garageInvoiceItemLinkApi,
  tableId: "inventory-movements-invoice-links-garage-table",
} as const;
