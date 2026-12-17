import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2DrawerRowList,
  type DrawerRowConfig,
} from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProfileViewData } from "../V2UserProfileDrawer.type";

interface ProfileWorkViewProps {
  data: ProfileViewData;
}

export function ProfileWorkView({ data }: ProfileWorkViewProps) {
  const { t } = useV2Translation();

  const rows: DrawerRowConfig[] = [
    {
      key: "department",
      label: t("v2.authProfile.department"),
      value: data.department,
    },
    {
      key: "position",
      label: t("v2.authProfile.position"),
      value: data.position,
    },
    {
      key: "systemRole",
      label: t("v2.authProfile.systemRole"),
      value: data.roleName,
    },
  ];

  return (
    <DrawerSection title={t("v2.authProfile.workInfo")}>
      <V2DrawerRowList rows={rows} />
    </DrawerSection>
  );
}
