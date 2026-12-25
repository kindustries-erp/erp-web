import { V2ErpResource } from "@/v2/shared/types";
import {
  createGoodsReceiptKeys,
  goodsReceiptViewVisibility,
} from "@/v2/core/goods-receipts";
import type {
  GoodsReceiptInvoiceMatching,
  GoodsReceiptModuleConfig,
} from "@/v2/core/goods-receipts";
import { garageGoodsReceiptsV2Api } from "./api/garageGoodsReceiptsApi";
import { garageInvoiceItemLinkApi } from "../api/garageInvoiceStockApi";
import { GarageReceivingWarehouseField } from "../components/GarageReceivingWarehouseField";
import { garageReceiptInvoiceApi } from "./api/garageReceiptInvoiceApi";
import { garageSourceOrderLoader } from "./api/garageGoodsReceiptSourceOrder";

const RECEIPTS_HREF = "/garage-stock-vouchers";

/** Sang trang nhập kho và điền sẵn phiếu mới theo đơn; giữ tiền tố `/v2` khi đang ở shell V2 */
const openReceiptFromOrder = (orderId: string) => {
  const base = window.location.pathname.startsWith("/v2/")
    ? `/v2${RECEIPTS_HREF}`
    : RECEIPTS_HREF;
  window.history.pushState(
    null,
    "",
    `${base}?fromOrder=${encodeURIComponent(orderId)}`,
  );
  window.dispatchEvent(new PopStateEvent("popstate"));
};

/** Khớp hóa đơn với phiếu nhập Garage, dùng cho phiếu nhập và hai tab của trang tồn kho */
export const garageReceiptInvoiceMatching: GoodsReceiptInvoiceMatching = {
  api: garageReceiptInvoiceApi,
  permissionCollection: V2ErpResource.GARAGE_INVOICE_STOCK,
  // Cột "Phiếu nhập" ở tab ghép dòng hóa đơn đổi theo
  relatedKeys: [["v2-garage-invoice-stock"]],
  onReceiveOrder: openReceiptFromOrder,
};

/** Cấu hình ghép core cho màn Nhập kho Garage: API, khóa cache, bảng và quyền riêng của garage */
export const garageGoodsReceiptsConfig: GoodsReceiptModuleConfig = {
  api: garageGoodsReceiptsV2Api,
  // Dùng chung tiền tố với khóa chứng từ và tồn kho: ghi sổ hoặc hủy phiếu nhập làm mới danh sách gộp và số dư
  keys: createGoodsReceiptKeys(["v2-garage-stock"]),
  tableId: "inventory-movements-receipts-garage-table",
  permissionCollection: V2ErpResource.GARAGE_GOODS_RECEIPTS,
  requiredFields: ["receiptDate", "sourceOrderId"],
  viewVisibility: goodsReceiptViewVisibility,
  // Lập phiếu nhập từ đơn mua garage đã phát hành (?fromOrder=<id>)
  sourceOrder: garageSourceOrderLoader,
  lineInvoice: true,
  invoiceMatching: garageReceiptInvoiceMatching,
  WarehouseField: GarageReceivingWarehouseField,
  // Hóa đơn thay thế đang bù cho dòng không hóa đơn của phiếu
  invoiceOffsets: (receiptId) =>
    garageInvoiceItemLinkApi.receiptOffsets!(receiptId),
};
