import {
  Columns3,
  FileSpreadsheet,
  Network,
  Plus,
  RefreshCw,
} from "lucide-react";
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

export const MIN_COMPARE_CASES = 2;
export const MAX_COMPARE_CASES = 3;

export interface BuildGarageCasesBulkActionsInput {
  t: Translate;
  selectedCount: number;
  onCompare: () => void;
}

/** Menu thao tác hàng loạt khi chọn nhiều phiếu ở tab Phiếu dịch vụ. */
export function buildGarageCasesBulkActions({
  t,
  selectedCount,
  onCompare,
}: BuildGarageCasesBulkActionsInput): V2DropdownGroup[] {
  const tooFew = selectedCount < MIN_COMPARE_CASES;
  const tooMany = selectedCount > MAX_COMPARE_CASES;
  const disabledReason = tooFew
    ? t("v2.garageCases.compare.needMin", "Chọn từ 2 đến 3 phiếu để so sánh")
    : tooMany
      ? t(
          "v2.garageCases.compare.exceedMax",
          "Chỉ so sánh được tối đa 3 phiếu cùng lúc",
        )
      : undefined;

  return [
    {
      groupLabel: t("v2.garageCases.compare.groupLabel", "So sánh"),
      items: [
        {
          key: "compare-cases",
          label: t("v2.garageCases.compare.action", "So sánh phiếu"),
          icon: <Columns3 className={ICON} />,
          disabled: tooFew || tooMany,
          disabledReason,
          onClick: onCompare,
        },
      ],
    },
  ];
}
