import "../garageCaseExport.locale";
import "../reconciliationGarage.locale";
import * as React from "react";
import { FileCheck2, FileSpreadsheet, Network, RefreshCw } from "lucide-react";
import {
  V2Dropdown,
  V2SplitButton,
  V2ToolbarIconButton,
  type V2DropdownGroup,
} from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { useMinimumSpin } from "@/v2/shared/hooks/useMinimumSpin";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageExportDrawer } from "../drawers/GarageExportDrawer";
import type { GarageExportKind } from "../drawers/GarageExportDrawer.hook";
import {
  ReconciliationGarageDrawer,
  type ReconciliationGarageTarget,
} from "../drawers/reconciliation-garage-drawer";
import type { CaseListParams } from "../domain/caseQuery.type";

export interface GarageCasesHeaderInput {
  /** Drawer hướng dẫn quy trình thuộc module khác nên tầng app ghép vào. */
  WorkflowGuide?: React.ComponentType<{ open: boolean; onClose: () => void }>;
  /** Tham số bảng của tab danh sách đang mở; tab khác trả `undefined` (không có Xuất theo bộ lọc). */
  getTableParams: () => CaseListParams | undefined;
  activeTab?: string;
  onReload?: () => void;
  isReloading?: boolean;
}

enum HeaderDrawer {
  GUIDE = "guide",
  EXPORT = "export",
}

const ICON = "h-4 w-4";

/** Nút đầu trang Hoạt động garage (dùng trên tab Tổng quan) và các drawer chúng mở. */
export function useGarageCasesHeader({
  WorkflowGuide,
  getTableParams,
  activeTab = "overview",
  onReload,
  isReloading = false,
}: GarageCasesHeaderInput) {
  const { t } = useV2Translation();
  const { spinning: reloadSpinning, trigger: triggerReloadSpin } =
    useMinimumSpin(isReloading);
  const [drawer, setDrawer] = React.useState<HeaderDrawer | null>(null);
  const close = () => setDrawer(null);
  const openGuide = React.useCallback(() => setDrawer(HeaderDrawer.GUIDE), []);
  const openExport = React.useCallback(
    () => setDrawer(HeaderDrawer.EXPORT),
    [],
  );
  const canReconcile = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.READ,
  });
  const [reconcile, setReconcile] =
    React.useState<ReconciliationGarageTarget | null>(null);
  const openReconcile = React.useCallback(
    (target: ReconciliationGarageTarget = {}) => setReconcile(target),
    [],
  );
  const openReconcilePeriod = React.useCallback(() => setReconcile({}), []);
  const guideText = t("v2.garageCasesPage.workflowGuide", "Sơ đồ quy trình");
  const exportText = t("v2.garageCaseExport.button", "Xuất Excel");

  const menuItems = [
    ...(canReconcile
      ? [
          {
            key: "reconcile",
            label: t("v2.reconciliationGarage.button"),
            icon: <FileCheck2 className={ICON} />,
            onClick: openReconcilePeriod,
          },
        ]
      : []),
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
  ];
  const groups: V2DropdownGroup[] = [
    {
      groupLabel: t("v2.garageCasesPage.actions.groupLookup", "Tra cứu"),
      items: menuItems,
    },
  ];

  const actions = (
    <div className="flex items-center gap-2">
      {onReload ? (
        <V2ToolbarIconButton
          label={t("v2.table.refresh", "Làm mới")}
          icon={
            <RefreshCw className={cn(ICON, reloadSpinning && "animate-spin")} />
          }
          disabled={isReloading}
          onClick={() => {
            triggerReloadSpin();
            onReload();
          }}
          data-testid="cases-garage-overview-reload"
        />
      ) : null}
      <V2SplitButton
        label={exportText}
        icon={<FileSpreadsheet className={ICON} />}
        onClick={openExport}
        testId="cases-garage-overview-actions"
        renderMenu={
          menuItems.length
            ? (trigger) => (
                <V2Dropdown groups={groups} trigger={trigger} align="end" />
              )
            : undefined
        }
      />
    </div>
  );

  const defaultExportKind: GarageExportKind =
    activeTab === "overview" ? "period" : "cases";
  const exportTableParams = getTableParams();

  const overlays = (
    <>
      {WorkflowGuide && drawer === HeaderDrawer.GUIDE ? (
        <WorkflowGuide open onClose={close} />
      ) : null}
      {drawer === HeaderDrawer.EXPORT ? (
        <GarageExportDrawer
          onClose={close}
          defaultKind={defaultExportKind}
          tableParams={exportTableParams}
        />
      ) : null}
    </>
  );

  // Render sau drawer phiếu dịch vụ để mở từ drawer phiếu vẫn nằm trên.
  const reconcileOverlay = (
    <ReconciliationGarageDrawer
      target={reconcile}
      onClose={() => setReconcile(null)}
    />
  );

  return {
    actions,
    overlays,
    reconcileOverlay,
    openReconcile: canReconcile ? openReconcile : undefined,
    /** Mở đối chiếu theo kỳ (không gắn sẵn phiếu). */
    openReconcilePeriod: canReconcile ? openReconcilePeriod : undefined,
    openGuide: WorkflowGuide ? openGuide : undefined,
    openExport,
  };
}
