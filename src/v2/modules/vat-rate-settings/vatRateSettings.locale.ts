import { registerV2ModuleLocale } from "@/v2/shared/locales";

registerV2ModuleLocale("vatRateSettings", {
  vi: {
    title: "Thuế suất VAT",
    description:
      "Mức mặc định cho phiếu dịch vụ và hóa đơn chưa ghi VAT, tính theo ngày hoàn thành phiếu.",
    add: "Thêm mức thuế",
    edit: "Sửa",
    delete: "Xóa",
    cancel: "Hủy",
    save: "Lưu",
    loadFailed: "Không tải được thuế suất VAT",
    saved: "Đã lưu mức thuế",
    deleted: "Đã xóa mức thuế",
    failed: "Không lưu được. Vui lòng thử lại.",
    addTitle: "Thêm mức thuế suất",
    editTitle: "Sửa mức thuế suất",
    rate: "Thuế suất",
    effectiveFrom: "Áp dụng từ ngày",
    status: "Tình trạng",
    current: "Đang áp dụng",
    upcoming: "Sắp áp dụng",
    past: "Đã qua",
    duplicate: "Ngày này đã có mức thuế.",
    pastWarning:
      "Ngày này không ở tương lai. Phiếu hoàn thành từ ngày này sẽ theo mức mới khi được sửa và lưu lại.",
    deleteTitle: "Xóa mức thuế suất",
    deleteMessage:
      "Xóa mức {{rate}}% áp dụng từ {{day}}? Các ngày này sẽ theo mức liền trước.",
  },
  en: {
    title: "VAT rates",
    description:
      "Default for service orders and invoices without VAT, based on the order's completion date.",
    add: "Add rate",
    edit: "Edit",
    delete: "Delete",
    cancel: "Cancel",
    save: "Save",
    loadFailed: "Could not load VAT rates",
    saved: "Rate saved",
    deleted: "Rate deleted",
    failed: "Could not save. Please try again.",
    addTitle: "Add VAT rate",
    editTitle: "Edit VAT rate",
    rate: "Rate",
    effectiveFrom: "Effective from",
    status: "Status",
    current: "In effect",
    upcoming: "Upcoming",
    past: "Past",
    duplicate: "This date already has a rate.",
    pastWarning:
      "This date is not in the future. Orders completed from this date use the new rate when edited and saved again.",
    deleteTitle: "Delete VAT rate",
    deleteMessage:
      "Delete the {{rate}}% rate effective from {{day}}? Those dates will use the previous rate.",
  },
});
