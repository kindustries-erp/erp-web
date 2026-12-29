import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { fixedAssetsEn } from "./locale/fixedAssets.en.locale";
import { fixedAssetsVi } from "./locale/fixedAssets.vi.locale";

/** Từ điển của Tài sản & công cụ dụng cụ (`v2.fixedAssets.*`). */
registerV2ModuleLocale("fixedAssets", {
  vi: fixedAssetsVi,
  en: fixedAssetsEn,
});
