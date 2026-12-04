import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { RESULTS_BY_TYPE } from "../../../domain/rules/receptionStatus.rule";
import {
  CheckResult,
  type CheckResultType,
} from "../../../domain/types/vehicleReception.types";

export interface CheckResultToggleProps {
  resultType: CheckResultType;
  value: CheckResult | null;
  onChange?: (value: CheckResult | null) => void;
  disabled?: boolean;
  /** Tên hạng mục, dùng cho nhãn truy cập */
  label: string;
}

const TONE: Partial<Record<CheckResult, string>> = {
  [CheckResult.OK]:
    "border-success bg-success text-success-foreground hover:bg-success hover:text-success-foreground",
  [CheckResult.YES]:
    "border-success bg-success text-success-foreground hover:bg-success hover:text-success-foreground",
  [CheckResult.CHECKED]:
    "border-success bg-success text-success-foreground hover:bg-success hover:text-success-foreground",
  [CheckResult.NG]:
    "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive hover:text-destructive-foreground",
  [CheckResult.NO]:
    "border-warning bg-warning text-warning-foreground hover:bg-warning hover:text-warning-foreground",
};

/** Nhóm nút chọn kết quả theo kiểu khối. Bấm lại nút đang chọn thì bỏ chọn. */
export const CheckResultToggle: React.FC<CheckResultToggleProps> = ({
  resultType,
  value,
  onChange,
  disabled,
  label,
}) => {
  const { t } = useV2Translation();
  return (
    <div role="radiogroup" aria-label={label} className="flex shrink-0 gap-1">
      {RESULTS_BY_TYPE[resultType].map((r) => {
        const active = value === r;
        return (
          <V2Button
            key={r}
            type="button"
            variant="outline"
            size="sm"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange?.(active ? null : r)}
            className={cn(
              "min-h-[44px] min-w-[44px] px-2 font-medium sm:min-h-8 sm:min-w-10",
              active
                ? (TONE[r] ?? "border-foreground/40 bg-muted text-foreground")
                : "text-muted-foreground",
            )}
          >
            {t(`v2.vehicleReceptions.result.${r}`, r)}
          </V2Button>
        );
      })}
    </div>
  );
};
CheckResultToggle.displayName = "CheckResultToggle";
