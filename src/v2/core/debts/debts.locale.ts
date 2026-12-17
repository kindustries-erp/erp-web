import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { debtsEn } from "./locales/debts.en";
import { debtsVi } from "./locales/debts.vi";

/**
 * Chữ hiển thị dùng chung của họ debts. Khóa dạng `v2.debts.*`;
 * module chỉ giữ tiêu đề và mô tả riêng.
 */
registerV2ModuleLocale("debts", { vi: debtsVi, en: debtsEn });
