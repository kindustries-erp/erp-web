import * as React from "react";
import { Receipt } from "lucide-react";
import type { OperatingExpenseRecord } from "@/v2/core/operating-expenses";
import {
  V2ModulePage,
  V2ModulePageTabVariant,
  V2PermissionGate,
} from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import "../../opexGarage.locale";
import { useOpexGarageListPage } from "./OpexGarageListPage.hook";
import {
  OpexGarageHeaderActions,
  OpexGarageOverlays,
} from "./OpexGarageListPage.parts";
import { buildOpexGarageTabs } from "./OpexGarageListPage.tabs";

export interface OpexGarageListPageProps {
  className?: string;
}

/** Trang `/garage-opex`: bảng chi phí theo nhóm, drawer và hộp xóa. */
const OpexGarageListPageContent: React.FC<OpexGarageListPageProps> = ({
  className,
}) => {
  const state = useOpexGarageListPage();
  const { t } = state;
  const tabs = React.useMemo(() => buildOpexGarageTabs(state), [state]);

  return (
    <V2ModulePage<OperatingExpenseRecord>
      className={className}
      tabVariant={V2ModulePageTabVariant.HEADER}
      title={t("v2.opexGarage.page.title")}
      description={t("v2.opexGarage.page.subtitle")}
      icon={<Receipt className="h-4 w-4" />}
      tabs={tabs}
      activeTab={state.activeTab}
      onTabChange={(key) => state.setActiveTab(key as typeof state.activeTab)}
      syncUrl
      actions={<OpexGarageHeaderActions state={state} />}
      overlays={<OpexGarageOverlays state={state} />}
    />
  );
};
/** Thiếu quyền đọc garage thì hiện trang 403, không gọi API. */
export const OpexGarageListPage: React.FC<OpexGarageListPageProps> = (
  props,
) => (
  <V2PermissionGate
    permission={{
      collection: V2ErpResource.GARAGE,
      action: V2ErpAction.READ,
    }}
  >
    <OpexGarageListPageContent {...props} />
  </V2PermissionGate>
);
OpexGarageListPage.displayName = "OpexGarageListPage";
