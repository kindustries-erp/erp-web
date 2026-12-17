import type { V2ComboboxOption } from "@/v2/shared/components/molecules/v2-combobox";
import type {
  GarageCaseCategoryOption,
  GarageCaseDetail,
} from "../../../cases";
import {
  garageCategoryName,
  selectableCaseCategories,
} from "../../garage-cases-table/garageCaseClassification.helper";
import { GARAGE_UNMAPPED_CATEGORY } from "../garageCaseConfigDraft.helper";

/** Danh mục được chọn, thêm giá trị đang lưu nếu nó đã tắt hoặc chưa có danh mục. */
export function buildGarageCategoryChoices(
  record: GarageCaseDetail,
  categories: GarageCaseCategoryOption[],
  currentId: string | null,
  locale: string,
): V2ComboboxOption[] {
  const choices = selectableCaseCategories(categories);
  const current = categories.find((c) => c.id === currentId);
  if (current && !choices.includes(current)) choices.push(current);
  const options = choices.map((c) => ({
    value: c.id,
    label: garageCategoryName(c, locale),
  }));
  if (currentId === GARAGE_UNMAPPED_CATEGORY) {
    options.push({
      value: GARAGE_UNMAPPED_CATEGORY,
      label: record.classification ?? "",
    });
  }
  return options;
}
