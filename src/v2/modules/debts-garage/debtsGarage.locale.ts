// Module dùng cả nhãn lõi `v2.debts.*`; nạp barrel lõi để locale lõi luôn được đăng ký cùng.
import "@/v2/core/debts";
import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { debtsGarageEn } from "./locales/debtsGarage.en";
import { debtsGarageVi } from "./locales/debtsGarage.vi";

/** Khóa `v2.debtsGarage.*`: tiêu đề, tab và chữ riêng của trang công nợ garage V2. */
registerV2ModuleLocale("debtsGarage", { vi: debtsGarageVi, en: debtsGarageEn });
