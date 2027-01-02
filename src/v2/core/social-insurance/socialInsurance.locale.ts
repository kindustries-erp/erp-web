import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { socialInsuranceEn } from "./locale/socialInsurance.en.locale";
import { socialInsuranceVi } from "./locale/socialInsurance.vi.locale";

/** Từ điển của BHXH (`v2.socialInsurance.*`). */
registerV2ModuleLocale("socialInsurance", {
  vi: socialInsuranceVi,
  en: socialInsuranceEn,
});
