import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { opexGarageEn } from "./locales/opexGarage.en";
import { opexGarageVi } from "./locales/opexGarage.vi";

/** Khóa `v2.opexGarage.*`: tiêu đề, hành động và thông báo riêng của module. */
registerV2ModuleLocale("opexGarage", { vi: opexGarageVi, en: opexGarageEn });
