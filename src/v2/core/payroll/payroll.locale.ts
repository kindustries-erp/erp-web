import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { payrollEn } from "./locale/payroll.en.locale";
import { payrollVi } from "./locale/payroll.vi.locale";

/** Từ điển của Tính lương (`v2.payroll.*`). */
registerV2ModuleLocale("payroll", { vi: payrollVi, en: payrollEn });
