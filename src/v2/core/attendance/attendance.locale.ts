import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { attendanceEn } from "./locale/attendance.en.locale";
import { attendanceVi } from "./locale/attendance.vi.locale";

/** Từ điển của Chấm công (`v2.attendance.*`). */
registerV2ModuleLocale("attendance", { vi: attendanceVi, en: attendanceEn });
