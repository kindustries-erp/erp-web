import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { spreadsheetEn } from "./locales/spreadsheet.en";
import { spreadsheetVi } from "./locales/spreadsheet.vi";

registerV2ModuleLocale("spreadsheet", {
  vi: spreadsheetVi,
  en: spreadsheetEn,
});
