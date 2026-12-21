import React from "react";
import { DownloadCloud, FileSpreadsheet, Network } from "lucide-react";
import type { ActionDropdownItem } from "@/shared/components/ActionDropdown";
import { KGARA_SYNC_UI_ENABLED } from "@/v2/shared/constants";

export interface GarageHeaderActionsConfig {
  canSyncGarage?: boolean;
  onExportExcel?: () => void;
  onOpenWorkflow?: () => void;
  onSyncGrossProfit?: () => void;
}

type Translate = (key: string, def?: string) => string;

/**
 * Nút chính của 2 tab garage: "Đồng bộ" khi KGara còn bật, ngược lại là "Xuất Excel".
 * Nhánh "Đồng bộ" ngừng dùng từ 2026-12-20 (KINDU-5634).
 */
export function buildGarageMainAction(
  config: {
    canSyncGarage?: boolean;
    onSync?: () => void;
    onExportExcel: () => void;
  },
  t: Translate,
) {
  if (KGARA_SYNC_UI_ENABLED) {
    return {
      createLabel: t("cases.actions.syncCases", "Đồng bộ"),
      createIcon: <DownloadCloud className="w-4 h-4 mr-1.5" />,
      onCreate: config.canSyncGarage ? config.onSync : undefined,
    };
  }
  return {
    createLabel: t("cases.actions.exportExcel", "Xuất Excel"),
    createIcon: <FileSpreadsheet className="w-4 h-4 mr-1.5" />,
    onCreate: config.onExportExcel,
  };
}

/**
 * Dropdown của nút chính dùng chung cho tab Tổng quan và Hoạt động garage. Khi KGara đã ngừng thì
 * "Xuất Excel" là nút chính nên không lặp lại trong dropdown.
 */
export function buildGarageHeaderActions(
  config: GarageHeaderActionsConfig,
  t: (key: string, def?: string) => string,
): ActionDropdownItem[] {
  return [
    {
      groupLabel: t("cases.actions.exportGroup", "Báo cáo & Xuất file"),
      items: [
        ...(KGARA_SYNC_UI_ENABLED
          ? [
              {
                label: t("cases.actions.exportExcel", "Xuất Excel"),
                icon: <FileSpreadsheet className="w-4 h-4 text-emerald-600" />,
                onClick: () => config.onExportExcel?.(),
              },
            ]
          : []),
        {
          label: t("cases.actions.viewWorkflow", "Xem sơ đồ quy trình"),
          icon: <Network className="w-4 h-4 text-violet-600" />,
          onClick: () => config.onOpenWorkflow?.(),
        },
      ],
    },
  ];
}
