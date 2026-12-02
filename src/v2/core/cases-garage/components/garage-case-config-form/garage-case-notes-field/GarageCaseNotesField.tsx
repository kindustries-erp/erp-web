import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface GarageCaseNotesFieldProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

/** Ghi chú ERP của phiếu ở chế độ sửa. */
export function GarageCaseNotesField({
  value,
  onChange,
  disabled,
}: GarageCaseNotesFieldProps) {
  const { t } = useV2Translation();
  const label = t("v2.garageCaseConfigForm.notes", "Ghi chú ERP");
  return (
    <DrawerField label={label} className="mt-2.5">
      <V2Textarea
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t(
          "v2.garageCaseConfigForm.notesPlaceholder",
          "Ghi chú nội bộ trên ERP",
        )}
      />
    </DrawerField>
  );
}
