import {
  DrawerField,
  DrawerSection,
  V2DrawerRowList,
  V2Textarea,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CompanyProfileFieldKey } from "../../../../domain/company-profile.enum";
import type { CompanyProfileFormValues } from "../../../../domain/rules/company-profile-form.rules";

interface CompanyNotesSectionProps {
  editing: boolean;
  form: CompanyProfileFormValues;
  onChange: <K extends keyof CompanyProfileFormValues>(
    key: K,
    value: CompanyProfileFormValues[K],
  ) => void;
}

export function CompanyNotesSection({
  editing,
  form,
  onChange,
}: CompanyNotesSectionProps) {
  const { t } = useV2Translation();

  if (!editing && !form.note) return null;

  return (
    <DrawerSection title={t("v2.companyProfile.notesSection")}>
      {editing ? (
        <DrawerField label={t("v2.companyProfile.note")}>
          <V2Textarea
            value={form.note}
            rows={3}
            className="text-base md:text-xs min-h-[80px] resize-none"
            onChange={(e) =>
              onChange(CompanyProfileFieldKey.NOTE, e.target.value)
            }
            placeholder={t("v2.companyProfile.notePlaceholder")}
          />
        </DrawerField>
      ) : (
        <V2DrawerRowList
          rows={[
            {
              key: "note",
              label: t("v2.companyProfile.note"),
              value: form.note,
              multiline: true,
            },
          ]}
        />
      )}
    </DrawerSection>
  );
}
