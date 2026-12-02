import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  caseCategoryLabel,
  findCaseCategory,
  garageCategoryName,
  isCaseClassificationLocked,
  selectableCaseCategories,
} from "../garageCaseClassification.helper";
import type { GarageCaseClassificationCellProps } from "./GarageCaseClassificationCell";

export function useClassificationCell({
  item,
  categories,
  locale,
  canUpdate,
  saving,
  onChange,
}: GarageCaseClassificationCellProps) {
  const { t } = useV2Translation();
  const locked = isCaseClassificationLocked(item);
  const baseLabel = caseCategoryLabel(item, categories, locale);
  const label =
    baseLabel && item.ojHasInvoice === true
      ? `${baseLabel} · ${t("v2.garageCases.classification.ojHasInvoice", "Có hóa đơn")}`
      : baseLabel;
  const selectedId = findCaseCategory(item, categories)?.id ?? null;

  const source = [item.customerSourceName, item.customerSourceCode]
    .filter(Boolean)
    .join(" · ");
  const hints = [
    label,
    locked &&
      t(
        "v2.garageCases.classification.ojLocked",
        "Xe tài khoản OJ luôn là phân loại OJ",
      ),
    source &&
      `${t("v2.garageCases.classification.fromKgara", "Phân loại từ KGara")}: ${source}`,
  ];

  const select = (categoryId: string | null) => {
    if (saving) return;
    const unchanged = categoryId
      ? categoryId === selectedId
      : !selectedId && !item.classification;
    if (unchanged) return;
    onChange(
      item,
      categoryId ? { categoryId } : { categoryId: null, classification: null },
    );
  };

  return {
    label,
    title: hints.filter(Boolean).join("\n") || undefined,
    editable: canUpdate && !locked,
    selectedId,
    options: selectableCaseCategories(categories).map((c) => ({
      id: c.id,
      label: garageCategoryName(c, locale),
    })),
    select,
  };
}
