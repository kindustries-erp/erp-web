import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { garageCashflowEn } from "./locales/garageCashflow.en";
import { garageCashflowVi } from "./locales/garageCashflow.vi";

/** Khóa `v2.garageCashflow.*`: trang thu chi garage V2. */
registerV2ModuleLocale("garageCashflow", {
  vi: garageCashflowVi,
  en: garageCashflowEn,
});
