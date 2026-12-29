import * as React from "react";
import { Receipt } from "lucide-react";
import {
  OPEX_COST_GROUPS,
  type OperatingExpenseRecord,
} from "@/v2/core/operating-expenses";
import type { V2ModuleTab } from "@/v2/shared/components";
import { resetV2TableUrl } from "@/v2/shared/utils/v2TableUrl";
import { useOpexGarageListPage } from "./OpexGarageListPage.hook";
import {
  OpexGarageHeaderActions,
  OpexGarageOverlays,
} from "./OpexGarageListPage.parts";
import { buildOpexGarageTabs } from "./OpexGarageListPage.tabs";
import {
  OPEX_GARAGE_ALL_TAB,
  type OpexGarageTabKey,
} from "./opexGarageList.config";

/** Khóa tab (và tiền tố URL `opex.*`) của chi phí vận hành khi nhúng vào trang khác. */
export const OPEX_GARAGE_EMBEDDED_TAB = "opex";

export interface OpexGarageEmbeddedTab {
  tab: V2ModuleTab<OperatingExpenseRecord>;
  actions: React.ReactNode;
  overlays: React.ReactNode;
}

/**
 * Chi phí vận hành Garage gói thành một tab để trang Thu chi & công nợ gắn vào. Các tab nhóm chi phí
 * của trang riêng trở thành nhóm lọc nhanh trên thanh công cụ; bảng, drawer, xuất Excel dùng lại nguyên.
 */
export function useOpexGarageEmbeddedTab(): OpexGarageEmbeddedTab {
  const state = useOpexGarageListPage();
  const { t, activeTab, setActiveTab } = state;
  const tab = React.useMemo<V2ModuleTab<OperatingExpenseRecord>>(() => {
    const source = buildOpexGarageTabs(state).find(
      (item) => item.key === activeTab,
    );
    if (!source || source.kind !== "list")
      throw new Error(`Thiếu tab chi phí ${activeTab}`);
    return {
      ...source,
      key: OPEX_GARAGE_EMBEDDED_TAB,
      label: t("v2.opexGarage.tabs.embedded"),
      icon: Receipt,
      tone: "warning",
      resetKey: activeTab,
      table: {
        ...source.table,
        toolbar: {
          ...source.table.toolbar,
          filterGroup: {
            title: t("v2.opexGarage.tabs.groupFilter"),
            allKey: OPEX_GARAGE_ALL_TAB,
            activeKey: activeTab,
            items: [OPEX_GARAGE_ALL_TAB, ...OPEX_COST_GROUPS].map((key) => ({
              key,
              label:
                key === OPEX_GARAGE_ALL_TAB
                  ? t("v2.opexGarage.tabs.all")
                  : t(`v2.operatingExpenses.costGroups.${key}`),
            })),
            onChange: (key) => {
              // Đổi nhóm thì bảng dựng lại từ trang 1.
              resetV2TableUrl(OPEX_GARAGE_EMBEDDED_TAB);
              setActiveTab(key as OpexGarageTabKey);
            },
          },
        },
      },
    };
  }, [state, t, activeTab, setActiveTab]);

  return {
    tab,
    actions: <OpexGarageHeaderActions state={state} />,
    overlays: <OpexGarageOverlays state={state} />,
  };
}
