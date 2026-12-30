import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { cashflowAttributeLabels } from "./locales/cashflowAttributeLabels";
import { cashflowB03En, cashflowB03Vi } from "./locales/cashflowB03.locale";
import {
  cashflowInvoiceStatusEn,
  cashflowInvoiceStatusVi,
} from "./locales/cashflowInvoiceStatus.locale";
import {
  cashflowOverviewEn,
  cashflowOverviewVi,
  cashflowPartnerFlowEn,
  cashflowPartnerFlowVi,
} from "./locales/cashflowOverview.locale";
import {
  cashflowQuestionEn,
  cashflowQuestionVi,
} from "./locales/cashflowQuestion.locale";
import { cashflowVouchersEn } from "./locales/cashflowVouchers.en";
import { cashflowVouchersVi } from "./locales/cashflowVouchers.vi";

/** Chữ dùng chung của họ cashflow-vouchers, khóa `v2.cashflowVouchers.*`. */
registerV2ModuleLocale("cashflowVouchers", {
  vi: {
    ...cashflowVouchersVi,
    ...cashflowAttributeLabels.vi,
    b03: cashflowB03Vi,
    overview: cashflowOverviewVi,
    partnerFlow: cashflowPartnerFlowVi,
    invoiceStatus: cashflowInvoiceStatusVi,
    question: cashflowQuestionVi,
  },
  en: {
    ...cashflowVouchersEn,
    ...cashflowAttributeLabels.en,
    b03: cashflowB03En,
    overview: cashflowOverviewEn,
    partnerFlow: cashflowPartnerFlowEn,
    invoiceStatus: cashflowInvoiceStatusEn,
    question: cashflowQuestionEn,
  },
});
