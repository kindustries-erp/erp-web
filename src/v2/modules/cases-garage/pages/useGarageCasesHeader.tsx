import "../garageCaseExport.locale";
import "../garageCaseSync.locale";
import * as React from "react";
import { FileSpreadsheet, Network, RefreshCw } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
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
}

enum HeaderDrawer {
  GUIDE = "guide",
  EXPORT = "export",
  SYNC = "sync",
}

/** Mobile chỉ còn icon, tên nút nằm ở `aria-label`. */
const label = (text: string) => (
  <V2Text as="span" className="ml-1.5 hidden text-inherit sm:inline">
    {text}
  </V2Text>
);

/** Nút đầu trang Hoạt động garage và các drawer chúng mở. */
export function useGarageCasesHeader({
  WorkflowGuide,
  getTableParams,
}: GarageCasesHeaderInput) {
  const { t } = useV2Translation();
  const canSync = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.CREATE,
  });
  const [drawer, setDrawer] = React.useState<HeaderDrawer | null>(null);
  const close = () => setDrawer(null);
  const guideText = t("v2.garageCasesPage.workflowGuide", "Sơ đồ quy trình");
  const exportText = t("v2.garageCaseExport.button", "Xuất Excel");
  const syncText = t("v2.garageCaseSync.button", "Đồng bộ");

  const actions = (
    <>
      {WorkflowGuide ? (
        <V2Button
          variant="outline"
          size="sm"
          aria-label={guideText}
          onClick={() => setDrawer(HeaderDrawer.GUIDE)}
        >
          <Network className="h-4 w-4" />
          {label(guideText)}
        </V2Button>
      ) : null}
      <V2Button
        variant="outline"
        size="sm"
        aria-label={exportText}
        onClick={() => setDrawer(HeaderDrawer.EXPORT)}
      >
        <FileSpreadsheet className="h-4 w-4" />
        {label(exportText)}
      </V2Button>
      {canSync ? (
        <V2Button
          variant="primary"
          size="sm"
          aria-label={syncText}
          onClick={() => setDrawer(HeaderDrawer.SYNC)}
        >
          <RefreshCw className="h-4 w-4" />
          {label(syncText)}
        </V2Button>
      ) : null}
    </>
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

  return { actions, overlays };
}
