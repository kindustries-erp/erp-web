import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { V2FormFieldConfig } from "@/v2/shared/components/molecules/v2-form-grid";
import { V2InfoHint } from "@/v2/shared/components/molecules/v2-info-hint";
import { V2RadioCardGroup } from "@/v2/shared/components/molecules/v2-radio-card-group";
import { V2Switch } from "@/v2/shared/components/atoms/v2-switch";
import { cn } from "@/v2/shared/utils/cn";
import type { GarageCaseVoucherDraft } from "../garageCaseVoucherDraft.helper";

type Translate = (key: string) => string;

export interface GarageVoucherExpectedToggleProps {
  t: Translate;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

/**
 * Công tắc "Phiếu dự kiến" đóng khung giống thẻ radio inline.
 * Mô tả chỉ hiện qua icon chấm than (hover trên desktop, chạm trên mobile).
 */
export function GarageVoucherExpectedToggle({
  t,
  checked,
  onCheckedChange,
  disabled,
}: GarageVoucherExpectedToggleProps) {
  const tr = (key: string) => t(`v2.garageCaseVouchers.form.${key}`);
  return (
    <div
      data-testid="garage-voucher-expected"
      className={cn(
        "flex items-center gap-1 rounded-lg border py-1 pl-2.5 pr-1 transition-colors",
        checked
          ? "border-primary/40 bg-primary/10"
          : "border-transparent bg-muted/20 hover:bg-muted/40",
      )}
    >
      <V2Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        label={tr("expected")}
        className="font-medium text-foreground"
      />
      <V2InfoHint
        ariaLabel={tr("expectedHintAria")}
        title={tr("expected")}
        content={tr("expectedHint")}
        data-testid="garage-voucher-expected-hint"
      />
    </div>
  );
}

/** Ô Thu/Chi của drawer: công tắc dự kiến và gợi ý loại phiếu nằm cùng hàng với radio. */
export function withGarageVoucherTypeAddon(
  fields: V2FormFieldConfig<GarageCaseVoucherDraft>[],
  addon: React.ReactNode,
): V2FormFieldConfig<GarageCaseVoucherDraft>[] {
  return fields.map((field) =>
    field.name !== "voucherType"
      ? field
      : {
          ...field,
          helperText: undefined,
          renderEdit: (props, onChange, values) => (
            <div className="flex flex-wrap items-center gap-1.5">
              <V2RadioCardGroup
                name={props.name || "voucherType"}
                ariaLabel={props.label || "voucherType"}
                options={props.options || []}
                value={props.value ? String(props.value) : ""}
                onValueChange={onChange}
                layout={field.optionsLayout}
              />
              {addon}
              <V2Text variant="helper" color="muted" className="leading-tight">
                {typeof field.helperText === "function"
                  ? field.helperText(values)
                  : field.helperText}
              </V2Text>
            </div>
          ),
        },
  );
}
