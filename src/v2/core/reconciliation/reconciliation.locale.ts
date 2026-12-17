import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { reconciliationEn } from "./locales/reconciliation.en";
import { reconciliationVi } from "./locales/reconciliation.vi";

/** Chữ dùng chung của họ reconciliation, khóa `v2.reconciliation.*`. */
registerV2ModuleLocale("reconciliation", {
  vi: reconciliationVi,
  en: reconciliationEn,
});
