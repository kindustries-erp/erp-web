import * as React from "react";
import { ClipboardCheck } from "lucide-react";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../receptionsGarage.locale";
import { CheckSettingsPanel } from "./CheckSettingsPanel";

const TAB_KEY = "settings";

/** Trang "Cấu hình tiếp nhận xe" trong Thiết lập chung: khối, hạng mục kiểm tra và góc chụp ảnh. */
export const VehicleCheckSettingsPage: React.FC = () => {
  const { t } = useV2Translation();
  const tabs = React.useMemo(
    () => [
      {
        key: TAB_KEY,
        label: t("v2.receptionsGarage.tabs.settings"),
        kind: "dashboard" as const,
        content: <CheckSettingsPanel />,
      },
    ],
    [t],
  );
  return (
    <V2ModulePage
      title={t("v2.receptionsGarage.settingsPage.title")}
      description={t("v2.receptionsGarage.settingsPage.subtitle")}
      icon={<ClipboardCheck className="h-4 w-4" />}
      tabs={tabs}
    />
  );
};
VehicleCheckSettingsPage.displayName = "VehicleCheckSettingsPage";
