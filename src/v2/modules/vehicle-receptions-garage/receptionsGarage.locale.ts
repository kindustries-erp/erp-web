import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { receptionsGarageEn } from "./locales/receptionsGarage.en";
import { receptionsGarageVi } from "./locales/receptionsGarage.vi";

/** Khóa `v2.receptionsGarage.*`: tab, hành động, xác nhận và thông báo của module. */
registerV2ModuleLocale("receptionsGarage", {
  vi: receptionsGarageVi,
  en: receptionsGarageEn,
});
