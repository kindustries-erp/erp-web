import { FileSpreadsheet, Network, Plus, RefreshCw } from "lucide-react";
import {
  V2Dropdown,
  V2SplitButton,
  V2Stack,
  V2ToolbarIconButton,
  type V2DropdownGroup,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageWorkshopScreen } from "./GarageWorkshopProgressPage.screen";

export interface GarageWorkshopActionsProps {
  screen: GarageWorkshopScreen;
  canSync?: boolean;
  onOpenExport?: () => void;
  onOpenSync?: () => void;
  onOpenGuide?: () => void;
}

const k = (key: string) => `v2.garageCases.workshop.${key}`;
const ICON = "h-4 w-4";

/** Nút Làm mới và nút hành động chính + dropdown chia nhóm (Tra cứu / Thao tác) của tab Tiến độ xưởng. */
export function GarageWorkshopActions({
  screen,
  canSync = false,
  onOpenExport,
  onOpenSync,
  onOpenGuide,
}: GarageWorkshopActionsProps) {
  const { t } = useV2Translation();
  const { vm, tr } = screen;
  const addLabel = t(k("addVehicle"), "Thêm xe vào bảng");
  const refreshLabel = t(k("refresh"), "Làm mới");

  const groups: V2DropdownGroup[] = [
    {
      groupLabel: t("v2.garageCasesPage.actions.groupLookup", "Tra cứu"),
      items: [
        ...(onOpenExport
          ? [
              {
                key: "export",
                label: t("v2.garageCaseExport.button", "Xuất Excel"),
                icon: <FileSpreadsheet className={ICON} />,
                onClick: onOpenExport,
              },
            ]
          : []),
        ...(onOpenGuide
          ? [
              {
                key: "guide",
                label: t("v2.garageCasesPage.workflowGuide", "Sơ đồ quy trình"),
                icon: <Network className={ICON} />,
                onClick: onOpenGuide,
              },
            ]
          : []),
        {
          key: "refresh",
          label: refreshLabel,
          icon: <RefreshCw className={ICON} />,
          onClick: vm.refetch,
        },
      ],
    },
    {
      groupLabel: t("v2.garageCasesPage.actions.groupOperate", "Thao tác"),
      hidden: !tr.canAdd && !(canSync && onOpenSync),
      items: [
        {
          key: "add-vehicle",
          label: addLabel,
          icon: <Plus className={ICON} />,
          hidden: !tr.canAdd,
          onClick: tr.openAdd,
        },
        ...(onOpenSync
          ? [
              {
                key: "sync",
                label: t("v2.garageCaseSync.button", "Đồng bộ"),
                icon: <RefreshCw className={ICON} />,
                hidden: !canSync,
                onClick: onOpenSync,
              },
            ]
          : []),
      ],
    },
  ];

  return (
    <V2Stack className="flex-row items-center gap-2">
      <V2ToolbarIconButton
        label={refreshLabel}
        icon={<RefreshCw className={ICON} />}
        onClick={vm.refetch}
      />
      <V2SplitButton
        label={
          tr.canAdd
            ? addLabel
            : t("v2.garageCasesPage.actions.more", "Thao tác")
        }
        icon={tr.canAdd ? <Plus className={ICON} /> : undefined}
        onClick={tr.canAdd ? tr.openAdd : undefined}
        renderMenu={(trigger) => (
          <V2Dropdown groups={groups} trigger={trigger} align="end" />
        )}
      />
    </V2Stack>
  );
}
