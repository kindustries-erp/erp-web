import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  DrawerField,
  V2DrawerRowList,
} from "@/v2/shared/components/molecules/v2-drawer-field";
import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

interface ProfileNotesSectionProps {
  editing: boolean;
  notes: string;
  onChange: (value: string) => void;
}

export function ProfileNotesSection({
  editing,
  notes,
  onChange,
}: ProfileNotesSectionProps) {
  const { t } = useV2Translation();

  if (!editing && !notes) return null;

  return (
    <DrawerSection title={t("v2.authProfile.notesSection")}>
      {editing ? (
        <DrawerField label={t("v2.authProfile.internalNotes")}>
          <V2Textarea
            className="min-h-[80px] resize-none text-base md:text-xs"
            value={notes}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t("v2.authProfile.notesPlaceholder")}
            rows={3}
          />
        </DrawerField>
      ) : (
        <V2DrawerRowList
          rows={[
            {
              key: "notes",
              label: t("v2.authProfile.notesSection"),
              value: notes,
              multiline: true,
            },
          ]}
        />
      )}
    </DrawerSection>
  );
}
