import { registerV2ModuleLocale } from "@/v2/shared/locales";

/** Chữ riêng của trang Bảng tính cá nhân; chữ lưới, toolbar, drawer dùng chung nằm ở lõi spreadsheet-core. */
registerV2ModuleLocale("spreadsheetPersonal", {
  vi: {
    page: { title: "Bảng tính cá nhân" },
    drawer: { title: "Bảng tính cá nhân đã lưu" },
    sync: {
      staleMessage:
        "Bảng tính đã được lưu ở tab hoặc thiết bị khác. Bản đang mở có thay đổi chưa lưu.",
      loadLatest: "Tải bản mới",
      keepMine: "Giữ bản của tôi",
      conflictTitle: "Có bản mới hơn",
      conflictMessage:
        "Bảng tính đã được lưu ở nơi khác sau khi bạn mở. Ghi đè sẽ thay bản đó bằng bản đang mở. Chọn Hủy để xem lại và dùng nút Tải bản mới.",
      overwrite: "Ghi đè",
      cancel: "Hủy",
    },
  },
  en: {
    page: { title: "Personal Spreadsheets" },
    drawer: { title: "Saved Personal Spreadsheets" },
    sync: {
      staleMessage:
        "This spreadsheet was saved in another tab or device. Your open copy has unsaved changes.",
      loadLatest: "Load latest",
      keepMine: "Keep mine",
      conflictTitle: "A newer version exists",
      conflictMessage:
        "This spreadsheet was saved elsewhere after you opened it. Overwrite replaces that version with yours. Choose Cancel to review and use Load latest.",
      overwrite: "Overwrite",
      cancel: "Cancel",
    },
  },
});
