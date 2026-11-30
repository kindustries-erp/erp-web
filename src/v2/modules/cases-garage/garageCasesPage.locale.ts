import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales";

/** Chữ riêng của trang phiếu dịch vụ garage V2 (`v2.garageCasesPage.*`). */
export const garageCasesPageLocale: V2ModuleLocale = {
  vi: {
    title: "Hoạt động garage",
    tabs: { overview: "Tổng quan", cases: "Phiếu dịch vụ" },
    empty: "Không có phiếu dịch vụ nào",
    drawer: {
      loadFailed: "Không tải được phiếu dịch vụ",
      graphFailed: "Không tải được sơ đồ chứng từ liên kết",
      customerFailed: "Không tải được phiếu và công nợ của khách",
      discard: {
        title: "Bỏ thay đổi chưa lưu?",
        message:
          "Phiếu đang mở còn thay đổi chưa lưu. Mở phiếu khác sẽ bỏ các thay đổi này.",
        confirm: "Bỏ thay đổi",
        cancel: "Tiếp tục sửa",
      },
    },
    workflowGuide: "Sơ đồ quy trình",
    toast: {
      configSaved: "Đã lưu cấu hình phiếu",
      configFailed: "Không lưu được cấu hình phiếu",
      loadFailed: "Không tải được danh sách phiếu",
      caseSynced: "Đã đồng bộ phiếu từ KGara",
      caseSyncFailed: "Không đồng bộ được phiếu từ KGara",
    },
  },
  en: {
    title: "Garage activities",
    tabs: { overview: "Overview", cases: "Service cases" },
    empty: "No service cases",
    drawer: {
      loadFailed: "Could not load the service case",
      graphFailed: "Could not load the linked documents graph",
      customerFailed: "Could not load the customer's cases and debt",
      discard: {
        title: "Discard unsaved changes?",
        message:
          "This case has unsaved changes. Opening another case discards them.",
        confirm: "Discard changes",
        cancel: "Keep editing",
      },
    },
    workflowGuide: "Workflow guide",
    toast: {
      configSaved: "Case settings saved",
      configFailed: "Could not save case settings",
      loadFailed: "Could not load service cases",
      caseSynced: "Case synced from KGara",
      caseSyncFailed: "Could not sync the case from KGara",
    },
  },
};

registerV2ModuleLocale("garageCasesPage", garageCasesPageLocale);
