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
    workflowGuide: "Sơ đồ quy trình",
    toast: {
      configSaved: "Đã lưu cấu hình phiếu",
      configFailed: "Không lưu được cấu hình phiếu",
      loadFailed: "Không tải được danh sách phiếu",
    },
  },
  en: {
    title: "Garage activities",
    tabs: { overview: "Overview", cases: "Service cases" },
    empty: "No service cases",
    workflowGuide: "Workflow guide",
    toast: {
      configSaved: "Case settings saved",
      configFailed: "Could not save case settings",
      loadFailed: "Could not load service cases",
    },
  },
};

registerV2ModuleLocale("garageCasesPage", garageCasesPageLocale);
