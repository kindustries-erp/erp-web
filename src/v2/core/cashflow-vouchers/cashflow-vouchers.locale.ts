import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { cashflowAttributeLabels } from "./locales/cashflowAttributeLabels";
import { cashflowVouchersEn } from "./locales/cashflowVouchers.en";
import { cashflowVouchersVi } from "./locales/cashflowVouchers.vi";

/** Chữ dùng chung của họ cashflow-vouchers, khóa `v2.cashflowVouchers.*`. */
registerV2ModuleLocale("cashflowVouchers", {
  vi: { ...cashflowVouchersVi, ...cashflowAttributeLabels.vi },
  en: { ...cashflowVouchersEn, ...cashflowAttributeLabels.en },
});
