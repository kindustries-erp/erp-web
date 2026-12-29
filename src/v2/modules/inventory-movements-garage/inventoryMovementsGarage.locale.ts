import { registerV2ModuleLocale } from "@/v2/shared/locales";

/** Chữ riêng của chứng từ kho và tồn kho Garage; phần dùng chung ở `v2.inventoryMovements.*` (core) */
registerV2ModuleLocale("garageStockVouchers", {
  vi: {
    title: "Chứng từ kho Garage",
    description: "Theo dõi phiếu nhập, xuất và điều chỉnh kho của garage",
    create: "Nhập mua hàng",
    types: {
      purchaseReceipt: "Nhập mua hàng",
      otherReceipt: "Nhập khác",
      issue: "Xuất kho",
      adjustment: "Điều chỉnh",
      transfer: "Điều chuyển",
    },
    stats: {
      summary: "Tổng hợp",
      count: "Số phiếu",
      byStatus: "Theo trạng thái",
      byType: "Theo loại",
      value: "Giá trị (không gồm phiếu hủy)",
      amount: "Tổng giá trị",
      status: {
        DRAFT: "Nháp",
        SENT: "Đang chuyển",
        POSTED: "Đã ghi sổ",
        CANCELLED: "Đã hủy",
      },
    },
  },
  en: {
    title: "Garage Stock Vouchers",
    description: "Track garage goods receipts, issues and adjustments",
    create: "Purchase receipt",
    types: {
      purchaseReceipt: "Purchase receipt",
      otherReceipt: "Other receipt",
      issue: "Issue",
      adjustment: "Adjustment",
      transfer: "Transfer",
    },
    stats: {
      summary: "Summary",
      count: "Vouchers",
      byStatus: "By status",
      byType: "By type",
      value: "Value (excluding cancelled)",
      amount: "Total value",
      status: {
        DRAFT: "Draft",
        SENT: "In transit",
        POSTED: "Posted",
        CANCELLED: "Cancelled",
      },
    },
  },
});

registerV2ModuleLocale("garageStockBalances", {
  vi: {
    title: "Tồn kho Garage",
    description: "Số dư tồn theo mã hàng và thẻ kho",
  },
  en: {
    title: "Garage Stock",
    description: "Stock on hand by item and stock card",
  },
});
