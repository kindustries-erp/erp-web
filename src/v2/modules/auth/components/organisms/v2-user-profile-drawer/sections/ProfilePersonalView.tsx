import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2DrawerRowList,
  type DrawerRowConfig,
} from "@/v2/shared/components/molecules/v2-drawer-field";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProfileViewData } from "../V2UserProfileDrawer.type";
import { ProfileStatusBadge } from "./ProfileStatusBadge";

interface ProfilePersonalViewProps {
  data: ProfileViewData;
}

export function ProfilePersonalView({ data }: ProfilePersonalViewProps) {
  const { t } = useV2Translation();

  const rows: DrawerRowConfig[] = [
    {
      key: "employeeCode",
      label: t("v2.authProfile.employeeCode"),
      value:
        data.employeeCode === "—" ? (
          "—"
        ) : (
          <V2Text variant="code">{data.employeeCode}</V2Text>
        ),
      copyable: data.employeeCode !== "—",
      copyText: data.employeeCode,
    },
    {
      key: "fullName",
      label: t("v2.authProfile.fullName"),
      value: data.fullName,
    },
    {
      key: "email",
      label: t("v2.authProfile.email"),
      value: data.email,
      copyable: data.email !== "—",
      copyText: data.email,
    },
    {
      key: "phone",
      label: t("v2.authProfile.phone"),
      value: data.phone,
      copyable: data.phone !== "—",
      copyText: data.phone,
    },
    {
      key: "status",
      label: t("v2.authProfile.status"),
      value: <ProfileStatusBadge status={data.status} />,
    },
  ];

  return (
    <DrawerSection title={t("v2.authProfile.personalInfo")}>
      <V2DrawerRowList rows={rows} />
    </DrawerSection>
  );
}
