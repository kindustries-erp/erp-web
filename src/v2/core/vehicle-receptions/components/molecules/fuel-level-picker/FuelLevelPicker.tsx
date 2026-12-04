import * as React from "react";
import { Fuel } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { cn } from "@/v2/shared/utils/cn";
import { FUEL_LABELS } from "../../../domain/rules/receptionStatus.rule";

export interface FuelLevelPickerProps {
  /** 0..4 (E..F) hoặc null khi chưa chọn */
  value: number | null;
  onChange?: (value: number | null) => void;
  disabled?: boolean;
  label: string;
}

/** Chọn mức nhiên liệu bằng một lần bấm (E, 1/4, 1/2, 3/4, F); bấm lại để bỏ chọn. */
export const FuelLevelPicker: React.FC<FuelLevelPickerProps> = ({
  value,
  onChange,
  disabled,
  label,
}) => (
  <div role="radiogroup" aria-label={label} className="flex items-center gap-1">
    <Fuel className="mr-1 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
    {FUEL_LABELS.map((text, idx) => {
      const active = value === idx;
      return (
        <V2Button
          key={text}
          type="button"
          variant="outline"
          size="sm"
          role="radio"
          aria-checked={active}
          disabled={disabled}
          onClick={() => onChange?.(active ? null : idx)}
          className={cn(
            "min-h-[44px] min-w-[44px] flex-1 px-1 sm:min-h-8",
            active
              ? "border-foreground bg-foreground text-background hover:bg-foreground hover:text-background"
              : "text-muted-foreground",
          )}
        >
          {text}
        </V2Button>
      );
    })}
  </div>
);
FuelLevelPicker.displayName = "FuelLevelPicker";
