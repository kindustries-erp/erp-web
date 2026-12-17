import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { netoffEn } from "./locales/netoff.en";
import { netoffVi } from "./locales/netoff.vi";

/** Chữ dùng chung của họ netoff, khóa `v2.netoff.*`. */
registerV2ModuleLocale("netoff", { vi: netoffVi, en: netoffEn });
