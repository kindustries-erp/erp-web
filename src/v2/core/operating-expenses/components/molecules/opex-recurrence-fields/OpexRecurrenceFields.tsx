import * as React from "react";
import { V2Switch } from "@/v2/shared/components/atoms/v2-switch";
import {
  DrawerField,
  DrawerRow,
} from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import {
  formatOpexPeriod,
  type OpexPeriod,
} from "../../../domain/rules/opexPeriod.rule";
import { OpexPeriodSelect } from "../opex-period-select";

export interface OpexRecurrenceValue {
  recurring: boolean;
  until: OpexPeriod | null;
}

export interface OpexRecurrenceFieldsProps {
  value: OpexRecurrenceValue;
  onChange: (value: OpexRecurrenceValue) => void;
  viewing?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Bật lặp hằng tháng và chọn hạn (bỏ trống = 12 tháng, như API). */
export const OpexRecurrenceFields: React.FC<OpexRecurrenceFieldsProps> = ({
  value,
  onChange,
  viewing,
  disabled,
  className,
}) => {
  const { t } = useV2Translation();
  const k = "v2.operatingExpenses.recurrence";

  if (viewing) {
    const text = value.recurring
      ? `${t(`${k}.monthly`)}${value.until ? ` → ${formatOpexPeriod(value.until)}` : ""}`
      : t(`${k}.none`);
    return (
      <DrawerRow
        label={t("v2.operatingExpenses.fields.recurrenceType")}
        value={text}
        className={className}
      />
    );
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <V2Switch
        data-testid="opex-recurring-switch"
        checked={value.recurring}
        disabled={disabled}
        label={t(`${k}.toggle`)}
        onCheckedChange={(recurring) =>
          onChange({ recurring, until: recurring ? value.until : null })
        }
      />
      {value.recurring && (
        <DrawerField label={t(`${k}.until`)} helperText={t(`${k}.untilHint`)}>
          <OpexPeriodSelect
            testId="opex-recurrence-until"
            value={value.until}
            clearable
            disabled={disabled}
            onChange={(until) => onChange({ ...value, until })}
          />
        </DrawerField>
      )}
    </div>
  );
};
