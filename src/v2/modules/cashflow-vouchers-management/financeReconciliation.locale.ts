import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { financeReconciliationEn } from "./locales/financeReconciliation.en";
import { financeReconciliationVi } from "./locales/financeReconciliation.vi";

/** Chữ riêng của đối soát dòng tiền với hóa đơn; khóa nào không có ở đây thì dùng chữ chung `v2.reconciliation.*`. */
export const FINANCE_RECON_TEXT_SCOPE = "v2.financeReconciliation";

registerV2ModuleLocale("financeReconciliation", {
  vi: financeReconciliationVi,
  en: financeReconciliationEn,
});
