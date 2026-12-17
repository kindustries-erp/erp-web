import type { GarageCaseCategoryOption, GarageCaseListItem } from "../../cases";

const OJ_ACCOUNT_KEY = "OJ";
/** `OJ_NGOAI` là mã cũ của phân loại `OJ`. */
const LEGACY_OJ_CODE = "OJ_NGOAI";

export const normalizeCaseCategoryCode = (
  code: string | null | undefined,
): string | null => (code === LEGACY_OJ_CODE ? "OJ" : code || null);

export const garageCategoryName = (
  category: GarageCaseCategoryOption,
  locale: string,
) => (locale === "en" && category.nameEn ? category.nameEn : category.name);

/** Tên phân loại theo mã (dùng cho ô lọc cột). Không thấy thì trả mã. */
export const garageCategoryNameByCode = (
  code: string,
  categories: GarageCaseCategoryOption[],
  locale: string,
) => {
  const found = categories.find((c) => c.code === code);
  return found ? garageCategoryName(found, locale) : code;
};

export function findCaseCategory(
  item: Pick<GarageCaseListItem, "categoryId" | "category" | "classification">,
  categories: GarageCaseCategoryOption[],
): GarageCaseCategoryOption | null {
  const byId = categories.find((c) => c.id === item.categoryId);
  if (byId) return byId;
  const code = normalizeCaseCategoryCode(
    item.category?.code ?? item.classification,
  );
  return categories.find((c) => c.code === code) ?? null;
}

/** Tên phân loại hiển thị; null là chưa phân loại. */
export function caseCategoryLabel(
  item: Pick<GarageCaseListItem, "categoryId" | "category" | "classification">,
  categories: GarageCaseCategoryOption[],
  locale: string,
): string | null {
  const found = findCaseCategory(item, categories);
  if (found) return garageCategoryName(found, locale);
  return item.category?.name || item.classification || null;
}

/** Danh mục được chọn: đang bật, bỏ mã cũ. */
export const selectableCaseCategories = (
  categories: GarageCaseCategoryOption[],
) => categories.filter((c) => c.isActive && c.code !== LEGACY_OJ_CODE);

/** Xe tài khoản KGara OJ luôn là phân loại OJ, API từ chối đổi. */
export const isCaseClassificationLocked = (
  item: Pick<GarageCaseListItem, "accountKey">,
) => item.accountKey === OJ_ACCOUNT_KEY;

/** Phiếu OJ (`ojHasInvoice` khác null): cờ công nợ theo hóa đơn đầu ra. */
export const isCaseDebtRuleLocked = (
  item: Pick<GarageCaseListItem, "ojHasInvoice">,
) => item.ojHasInvoice !== null;
