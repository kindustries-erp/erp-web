import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { operatingExpensesEn } from "./locales/operatingExpenses.en";
import { operatingExpensesVi } from "./locales/operatingExpenses.vi";

/**
 * Chữ hiển thị dùng chung của họ operating-expenses. Khóa dạng `v2.operatingExpenses.*`;
 * module chỉ giữ tiêu đề và mô tả riêng.
 */
registerV2ModuleLocale("operatingExpenses", {
  vi: operatingExpensesVi,
  en: operatingExpensesEn,
});
