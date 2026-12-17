import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface GarageCaseNotesFieldProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Render dạng ô nhập đặt trực tiếp trong `DrawerRow` (không bọc `DrawerField` nhãn trên). */
  inline?: boolean;
  /** Nhãn và placeholder khác cho ô ghi chú khác (mặc định là ghi chú nội bộ). */
  label?: string;
  placeholder?: string;
}

/** Ghi chú của phiếu ở chế độ sửa. */
export function GarageCaseNotesField({
  value,
  onChange,
  disabled,
  inline = false,
  label: labelProp,
  placeholder,
}: GarageCaseNotesFieldProps) {
  const { t } = useV2Translation();
  const label = labelProp ?? t("v2.garageCaseConfigForm.notes", "Ghi chú");
  const textarea = (
    <V2Textarea
      aria-label={label}
      rows={inline ? 2 : undefined}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      placeholder={
        placeholder ??
        t("v2.garageCaseConfigForm.notesPlaceholder", "Ghi chú nội bộ")
      }
    />
  );
  if (inline) return textarea;
  return (
    <DrawerField label={label} className="mt-2.5">
      {textarea}
    </DrawerField>
  );
}
