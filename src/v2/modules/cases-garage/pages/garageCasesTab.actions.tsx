import { FileSpreadsheet, Network, Plus, RefreshCw } from "lucide-react";
import type { V2DropdownGroup } from "@/v2/shared/components";
import type { V2TableToolbarConfig } from "@/v2/shared/components/organisms/v2-standard-table";

type Translate = (key: string, fallback?: string) => string;

export interface BuildGarageCasesToolbarCreateInput {
  t: Translate;
  canCreate: boolean;
  canSync: boolean;
  onCreate: () => void;
  onOpenExport: () => void;
  onOpenSync: () => void;
  onOpenGuide?: () => void;
}

const ICON = "h-4 w-4";

/**
 * Nút hành động chính + menu dropdown chia nhóm trên toolbar tab Phiếu dịch vụ:
 * nhóm "Tra cứu" (Xuất Excel, Sơ đồ quy trình) và nhóm "Thao tác" (Thêm phiếu dịch vụ, Đồng bộ).
 */
export function buildGarageCasesToolbarCreate({
  t,
  canCreate,
  canSync,
  onCreate,
  onOpenExport,
  onOpenSync,
  onOpenGuide,
}: BuildGarageCasesToolbarCreateInput): V2TableToolbarConfig["create"] {
  const createLabel = t("v2.garageCasesPage.create.add", "Thêm phiếu dịch vụ");
  const actions: V2DropdownGroup[] = [
    {
      groupLabel: t("v2.garageCasesPage.actions.groupLookup", "Tra cứu"),
      items: [
        {
          key: "export",
          label: t("v2.garageCaseExport.button", "Xuất Excel"),
          icon: <FileSpreadsheet className={ICON} />,
          onClick: onOpenExport,
        },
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
      ],
    },
    {
      groupLabel: t("v2.garageCasesPage.actions.groupOperate", "Thao tác"),
      hidden: !canCreate && !canSync,
      items: [
        {
          key: "create",
          label: createLabel,
          icon: <Plus className={ICON} />,
          hidden: !canCreate,
          onClick: onCreate,
        },
        {
          key: "sync",
          label: t("v2.garageCaseSync.button", "Đồng bộ"),
          icon: <RefreshCw className={ICON} />,
          hidden: !canSync,
          onClick: onOpenSync,
        },
      ],
    },
  ];

  if (!canCreate) {
    return {
      label: t("v2.garageCasesPage.actions.more", "Thao tác"),
      actions,
    };
  }

  return {
    label: createLabel,
    icon: <Plus className={ICON} />,
    onClick: onCreate,
    actions,
  };
}
