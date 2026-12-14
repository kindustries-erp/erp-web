import "../garageCaseExport.locale";
import "../garageCaseSync.locale";
import * as React from "react";
import { FileSpreadsheet, Network, RefreshCw } from "lucide-react";
import {
  V2Button,
  V2Dropdown,
  V2SplitButton,
  type V2DropdownGroup,
} from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseExportDrawer } from "../drawers/GarageCaseExportDrawer";
import { GarageCaseSyncDrawer } from "../drawers/GarageCaseSyncDrawer";
import type { CaseListParams } from "../domain/caseQuery.type";

export interface GarageCasesHeaderInput {
  /** Drawer hướng dẫn quy trình thuộc module khác nên tầng app ghép vào. */
  WorkflowGuide?: React.ComponentType<{ open: boolean; onClose: () => void }>;
  getTableParams: () => CaseListParams;
  onReload?: () => void;
  isReloading?: boolean;
}

enum HeaderDrawer {
  GUIDE = "guide",
  EXPORT = "export",
  SYNC = "sync",
}

const ICON = "h-4 w-4";

/** Nút đầu trang Hoạt động garage (dùng trên tab Tổng quan) và các drawer chúng mở. */
export function useGarageCasesHeader({
  WorkflowGuide,
  getTableParams,
  onReload,
  isReloading = false,
}: GarageCasesHeaderInput) {
  const { t } = useV2Translation();
  const canSync = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.CREATE,
  });
  const [drawer, setDrawer] = React.useState<HeaderDrawer | null>(null);
  const close = () => setDrawer(null);
  const openGuide = React.useCallback(() => setDrawer(HeaderDrawer.GUIDE), []);
  const openExport = React.useCallback(
    () => setDrawer(HeaderDrawer.EXPORT),
    [],
  );
  const openSync = React.useCallback(() => setDrawer(HeaderDrawer.SYNC), []);
  const guideText = t("v2.garageCasesPage.workflowGuide", "Sơ đồ quy trình");
  const exportText = t("v2.garageCaseExport.button", "Xuất Excel");
  const syncText = t("v2.garageCaseSync.button", "Đồng bộ");

  const groups: V2DropdownGroup[] = [
    {
      groupLabel: t("v2.garageCasesPage.actions.groupLookup", "Tra cứu"),
      items: [
        {
          key: "export",
          label: exportText,
          icon: <FileSpreadsheet className={ICON} />,
          onClick: openExport,
        },
        ...(WorkflowGuide
          ? [
              {
                key: "guide",
                label: guideText,
                icon: <Network className={ICON} />,
                onClick: openGuide,
              },
            ]
          : []),
      ],
    },
    {
      groupLabel: t("v2.garageCasesPage.actions.groupOperate", "Thao tác"),
      hidden: !canSync,
      items: [
        {
          key: "sync",
          label: syncText,
          icon: <RefreshCw className={ICON} />,
          hidden: !canSync,
          onClick: openSync,
        },
      ],
    },
  ];

  const actions = (
    <div className="flex items-center gap-2">
      {onReload ? (
        <V2Button
          variant="outline"
          size="sm"
          onClick={onReload}
          disabled={isReloading}
          leftIcon={
            <RefreshCw
              className={cn("h-3.5 w-3.5", isReloading && "animate-spin")}
            />
          }
          data-testid="cases-garage-overview-reload"
        >
          {t("v2.table.refresh", "Làm mới")}
        </V2Button>
      ) : null}
      <V2SplitButton
        label={
          canSync ? syncText : t("v2.garageCasesPage.actions.more", "Thao tác")
        }
        icon={canSync ? <RefreshCw className={ICON} /> : undefined}
        onClick={canSync ? openSync : undefined}
        renderMenu={(trigger) => (
          <V2Dropdown groups={groups} trigger={trigger} align="end" />
        )}
      />
    </div>
  );

  const overlays = (
    <>
      {WorkflowGuide && drawer === HeaderDrawer.GUIDE ? (
        <WorkflowGuide open onClose={close} />
      ) : null}
      {drawer === HeaderDrawer.EXPORT ? (
        <GarageCaseExportDrawer
          onClose={close}
          tableParams={getTableParams()}
        />
      ) : null}
      {canSync && drawer === HeaderDrawer.SYNC ? (
        <GarageCaseSyncDrawer onClose={close} />
      ) : null}
    </>
  );

  return {
    actions,
    overlays,
    canSync,
    openGuide: WorkflowGuide ? openGuide : undefined,
    openExport,
    openSync,
  };
}
