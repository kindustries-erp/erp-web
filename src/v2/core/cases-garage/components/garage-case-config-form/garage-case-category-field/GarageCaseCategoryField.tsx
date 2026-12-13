import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  GarageCaseCategoryOption,
  GarageCaseDetail,
} from "../../../cases";
import { isCaseClassificationLocked } from "../../garage-cases-table/garageCaseClassification.helper";
import { buildGarageCategoryChoices } from "../garage-case-config-form/GarageCaseConfigForm.helper";

export interface GarageCaseCategoryFieldProps {
  /** Phiếu đang sửa; phiếu mới truyền phiếu ảo (không có `accountKey` thì không khóa). */
  record: Pick<GarageCaseDetail, "accountKey" | "classification">;
  categories: GarageCaseCategoryOption[];
  value: string | null;
  /** Giá trị lúc bắt đầu sửa: vẫn hiện được nếu danh mục đó đã tắt. */
  baselineId?: string | null;
  onChange: (categoryId: string | null) => void;
  disabled?: boolean;
  /** Mở sẵn danh sách khi vừa bật edit từ chế độ xem. */
  defaultOpen?: boolean;
}

/** Ô chọn Phân loại theo danh mục phân loại; xe tài khoản OJ luôn khóa ở OJ. */
export function GarageCaseCategoryField({
  record,
  categories,
  value,
  baselineId = null,
  onChange,
  disabled,
  defaultOpen,
}: GarageCaseCategoryFieldProps) {
  const { t, locale } = useV2Translation();
  const locked = isCaseClassificationLocked(record);
  const label = t("v2.garageCaseConfigForm.classification", "Phân loại");
  return (
    <DrawerField label={label}>
      <V2Combobox
        aria-label={label}
        value={value}
        searchable={false}
        defaultOpen={defaultOpen}
        options={buildGarageCategoryChoices(
          record as GarageCaseDetail,
          categories,
          baselineId,
          locale,
        )}
        onValueChange={onChange}
        placeholder={t(
          "v2.garageCaseConfigForm.classificationPlaceholder",
          "Chọn phân loại",
        )}
        clearable
        disabled={disabled || locked}
      />
      {locked && (
        <V2Text variant="caption" color="muted">
          {t(
            "v2.garageCases.classification.ojLocked",
            "Xe tài khoản OJ luôn là phân loại OJ",
          )}
        </V2Text>
      )}
    </DrawerField>
  );
}
