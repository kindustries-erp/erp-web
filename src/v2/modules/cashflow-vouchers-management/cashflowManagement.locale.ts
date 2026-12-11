import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { cashflowManagementEn } from "./locales/cashflowManagement.en";
import { cashflowManagementVi } from "./locales/cashflowManagement.vi";

/** Khóa `v2.cashflowManagement.*`: trang sao kê / sổ quỹ V2. */
registerV2ModuleLocale("cashflowManagement", {
  vi: cashflowManagementVi,
  en: cashflowManagementEn,
});
