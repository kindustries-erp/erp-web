import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  DrawerField,
  V2DrawerRowList,
} from "@/v2/shared/components/molecules/v2-drawer-field";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  ProfileEditForm,
  ProfileViewData,
} from "../V2UserProfileDrawer.type";
import { ProfileStatusBadge } from "./ProfileStatusBadge";

interface ProfilePersonalEditProps {
  data: ProfileViewData;
  form: ProfileEditForm;
  onChange: <K extends keyof ProfileEditForm>(
    key: K,
    value: ProfileEditForm[K],
  ) => void;
}

const INPUT_CLASS = "text-base md:text-xs min-h-[44px] md:min-h-0";

export function ProfilePersonalEdit({
  data,
  form,
  onChange,
}: ProfilePersonalEditProps) {
  const { t } = useV2Translation();

  return (
    <DrawerSection title={t("v2.authProfile.personalInfo")}>
      <V2DrawerRowList
        rows={[
          {
            key: "employeeCode",
            label: t("v2.authProfile.employeeCode"),
            value:
              data.employeeCode === "—" ? (
                "—"
              ) : (
                <V2Text variant="code">{data.employeeCode}</V2Text>
              ),
          },
        ]}
      />
      <DrawerField label={t("v2.authProfile.fullName")} required>
        <V2Input
          type="text"
          inputClassName={INPUT_CLASS}
          value={form.fullName}
          onChange={(e) => onChange("fullName", e.target.value)}
          placeholder={t("v2.authProfile.fullNamePlaceholder")}
        />
      </DrawerField>
      <DrawerField label={t("v2.authProfile.email")}>
        <V2Input
          type="email"
          inactive
          inputClassName={INPUT_CLASS}
          value={data.email}
          placeholder={t("v2.authProfile.emailPlaceholder")}
        />
      </DrawerField>
      <DrawerField label={t("v2.authProfile.phone")}>
        <V2Input
          type="tel"
          inputClassName={INPUT_CLASS}
          value={form.phone}
          onChange={(e) => onChange("phone", e.target.value)}
          placeholder={t("v2.authProfile.phonePlaceholder")}
        />
      </DrawerField>
      <V2DrawerRowList
        rows={[
          {
            key: "status",
            label: t("v2.authProfile.status"),
            value: <ProfileStatusBadge status={data.status} />,
          },
        ]}
      />
    </DrawerSection>
  );
}
