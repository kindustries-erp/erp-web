import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  GarageCaseAttributeDefOption,
  GarageCaseAttributeOption,
} from "../../../cases";
import { garageAttributeOptionLabel } from "../../garage-case-side-panel";
import { GarageCaseFlagField } from "../garage-case-flag-field";

export interface GarageCaseAttributeFieldProps {
  def: GarageCaseAttributeDefOption;
  name: string;
  value: string;
  /** Lựa chọn hợp lệ của danh sách; null là phải chọn cha trước. */
  options: GarageCaseAttributeOption[] | null;
  disabled?: boolean;
  onChange: (value: string) => void;
}

const DATE_PREFIX = /^\d{4}-\d{2}-\d{2}/;
const CHECKED = ["true", "1"];

/** Ô nhập một thuộc tính tùy chỉnh theo kiểu của định nghĩa. */
export function GarageCaseAttributeField({
  def,
  name,
  value,
  options,
  disabled,
  onChange,
}: GarageCaseAttributeFieldProps) {
  const { t, locale } = useV2Translation();

  if (def.fieldType === "CHECKBOX") {
    return (
      <GarageCaseFlagField
        label={name}
        checked={CHECKED.includes(value.toLowerCase())}
        disabled={disabled}
        onChange={(checked) => onChange(String(checked))}
      />
    );
  }

  const control = () => {
    if (def.fieldType === "SELECT") {
      return (
        <V2Combobox
          aria-label={name}
          value={value || null}
          options={(options ?? []).map((option) => ({
            value: option.value,
            label: garageAttributeOptionLabel(option, locale),
          }))}
          onValueChange={(next) => onChange(next ?? "")}
          placeholder={
            options
              ? t("v2.garageCaseConfigForm.selectPlaceholder", "Chọn giá trị")
              : t(
                  "v2.garageCaseConfigForm.selectParentFirst",
                  "Chọn thuộc tính cha trước",
                )
          }
          clearable={!def.isRequired}
          disabled={disabled || !options}
        />
      );
    }
    if (def.fieldType === "DATE") {
      return (
        <V2DatePicker
          aria-label={name}
          value={DATE_PREFIX.exec(value)?.[0] ?? null}
          onValueChange={(next) => onChange(next ?? "")}
          clearable={!def.isRequired}
          disabled={disabled}
        />
      );
    }
    return (
      <V2Input
        aria-label={name}
        type={def.fieldType === "NUMBER" ? "number" : "text"}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  };

  return (
    <DrawerField label={name} required={def.isRequired}>
      {control()}
    </DrawerField>
  );
}
