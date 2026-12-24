import { ChevronDown } from "lucide-react";
import { V2Button, V2Icon, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type {
  GarageCaseCategoryOption,
  GarageCaseDetail,
} from "../../../cases";
import { caseCategoryLabel } from "../../garage-cases-table/garageCaseClassification.helper";

export interface GarageCaseClassificationValueProps {
  record: GarageCaseDetail;
  categories?: GarageCaseCategoryOption[];
  /** Có quyền sửa: bấm để bật chế độ sửa và mở danh sách phân loại. */
  onEdit?: () => void;
}

/** Phân loại của phiếu ở chế độ xem; có `onEdit` thì là nút sửa nhanh. */
export function GarageCaseClassificationValue({
  record,
  categories = [],
  onEdit,
}: GarageCaseClassificationValueProps) {
  const { t, locale } = useV2Translation();
  const category = caseCategoryLabel(record, categories, locale);
  const text =
    category ??
    t("v2.garageCases.classification.unclassified", "Chưa phân loại");
  if (!onEdit)
    return (
      <V2Text variant="body" className="min-h-8 content-center">
        {text}
      </V2Text>
    );
  return (
    <V2Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={t(
        "v2.garageCaseSidePanel.attributes.classification",
        "Phân loại",
      )}
      className={cn(
        "w-full justify-between font-normal",
        !category && "border-dashed text-muted-fg",
      )}
      onClick={onEdit}
    >
      {text}
      <V2Icon icon={ChevronDown} size={12} className="shrink-0 opacity-70" />
    </V2Button>
  );
}
