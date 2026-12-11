import { V2Text } from "@/v2/shared/components/atoms";
import {
  V2Combobox,
  type V2ComboboxOption,
} from "@/v2/shared/components/molecules/v2-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CasePeriodConditions } from "./GarageCaseExportDrawer.helper";

export const ALL_CLASSIFICATIONS = "ALL";

type Extras = Pick<
  CasePeriodConditions,
  "dateType" | "classification" | "status"
>;

export interface GarageCaseExportPeriodExtrasProps {
  value: Extras;
  onChange: (value: Extras) => void;
  classificationOptions: V2ComboboxOption[];
}

/** Điều kiện chỉ dùng khi xuất theo kỳ: loại ngày, phân loại, trạng thái. */
export function GarageCaseExportPeriodExtras({
  value,
  onChange,
  classificationOptions,
}: GarageCaseExportPeriodExtrasProps) {
  const { t } = useV2Translation();
  const fields = [
    {
      key: "dateType",
      label: t("v2.garageCaseExport.dateType", "Loại ngày lọc"),
      options: [
        {
          value: "completion_date",
          label: t("v2.garageCaseExport.dateCompletion", "Ngày hoàn thành"),
        },
        {
          value: "case_date",
          label: t(
            "v2.garageCaseExport.dateCase",
            "Ngày tiếp nhận / phát sinh",
          ),
        },
      ],
    },
    {
      key: "classification",
      label: t("v2.garageCaseExport.classification", "Phân loại vụ việc"),
      options: [
        {
          value: ALL_CLASSIFICATIONS,
          label: t(
            "v2.garageCaseExport.allClassifications",
            "Tất cả phân loại",
          ),
        },
        ...classificationOptions,
      ],
    },
    {
      key: "status",
      label: t("v2.garageCaseExport.status", "Trạng thái phiếu"),
      options: [
        {
          value: "completed",
          label: t(
            "v2.garageCaseExport.statusCompleted",
            "Đã kết thúc (mặc định)",
          ),
        },
        {
          value: "all",
          label: t("v2.garageCaseExport.statusAll", "Tất cả trạng thái"),
        },
      ],
    },
  ] as const;

  return (
    <div className="space-y-3">
      {fields.map((field) => (
        <div key={field.key} className="space-y-1.5">
          <V2Text variant="label">{field.label}</V2Text>
          <V2Combobox
            aria-label={field.label}
            options={[...field.options]}
            value={value[field.key] || ALL_CLASSIFICATIONS}
            onValueChange={(next) => {
              if (next) onChange({ ...value, [field.key]: next } as Extras);
            }}
            searchable={false}
          />
        </div>
      ))}
    </div>
  );
}
