import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales/moduleRegistry";

export const garageCaseHistoryLocale: V2ModuleLocale = {
  vi: {
    title: "Lịch sử phiếu",
    sourceNote:
      "Các mốc dựng từ dữ liệu phiếu, hóa đơn liên kết và khoản thu chi; đây không phải nhật ký thao tác.",
    empty: "Chưa có mốc nào",
    loadFailed: "Không tải được lịch sử phiếu",
    event: {
      received: "Tiếp nhận xe, lập phiếu",
      started: "Bắt đầu sửa chữa",
      completed: "Hoàn thành sửa chữa",
      delivered: "Bàn giao xe",
      updated: "Cập nhật gần nhất trên ERP",
      invoiceLinked: "Liên kết hóa đơn",
    },
  },
  en: {
    title: "Case history",
    sourceNote:
      "Milestones are built from case data, linked invoices and receipts or payments; this is not an action log.",
    empty: "No milestones yet",
    loadFailed: "Could not load the case history",
    event: {
      received: "Vehicle received, case opened",
      started: "Repair started",
      completed: "Repair completed",
      delivered: "Vehicle delivered",
      updated: "Last updated in ERP",
      invoiceLinked: "Invoice linked",
    },
  },
};

registerV2ModuleLocale("garageCaseHistory", garageCaseHistoryLocale);
