import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { invoicesEn } from "./invoices.en";
import { invoicesVi } from "./invoices.vi";

export const invoicesLocale = {
  vi: invoicesVi,
  en: invoicesEn,
};

registerV2ModuleLocale("invoices", invoicesLocale);
