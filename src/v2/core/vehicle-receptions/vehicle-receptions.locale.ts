import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { vehicleReceptionsEn } from "./locales/vehicleReceptions.en";
import { vehicleReceptionsVi } from "./locales/vehicleReceptions.vi";

/** Chữ hiển thị dùng chung của họ vehicle-receptions, khóa `v2.vehicleReceptions.*`. */
registerV2ModuleLocale("vehicleReceptions", {
  vi: vehicleReceptionsVi,
  en: vehicleReceptionsEn,
});
