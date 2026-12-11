import type { DrawerAction } from "@/v2/shared/components/molecules/v2-drawer-footer";
import type { V2TabItemData } from "@/v2/shared/components/molecules/v2-tab-bar";
import { V2FilterDrawerTab } from "./V2TableFilterDrawer.ui.hook";

type Translate = (
  key: string,
  options?: string | Record<string, unknown>,
) => string;

interface FilterDrawerActionParams {
  tab?: V2FilterDrawerTab;
  activeCount: number;
  onReset: () => void;
  onClose: () => void;
  onApply?: () => void;
  onResetLayout?: () => void;
  isCustomized?: boolean;
  t: Translate;
}

/** Footer của drawer lọc & cài đặt: Khôi phục (tab Hiển thị cột) hoặc Xóa bộ lọc (bên trái) và Áp dụng / Đóng */
export function buildFilterDrawerActions({
  tab,
  activeCount,
  onReset,
  onClose,
  onApply,
  onResetLayout,
  isCustomized = false,
  t,
}: FilterDrawerActionParams): DrawerAction[] {
  if (tab === V2FilterDrawerTab.COLUMN_VISIBILITY && onResetLayout) {
    return [
      {
        label: t("v2.table.resetLayout", "Khôi phục"),
        onClick: onResetLayout,
        disabled: !isCustomized,
        variant: "outline",
        align: "left",
      },
      {
        label: t("v2.table.filterDone", "Đóng"),
        onClick: onClose,
        primary: true,
        variant: "primary",
        align: "right",
      },
    ];
  }
  const showApply = tab === V2FilterDrawerTab.COLUMNS && Boolean(onApply);
  return [
    {
      label: t("v2.table.resetAllFilters"),
      onClick: onReset,
      disabled: activeCount === 0,
      variant: "outline",
      align: "left",
    },
    {
      label: showApply
        ? t("v2.table.apply", "Áp dụng")
        : t("v2.table.filterDone"),
      onClick: showApply ? onApply : onClose,
      primary: true,
      variant: "primary",
      align: "right",
    },
  ];
}

/** Tab của drawer lọc & cài đặt: Cột, Bộ lọc đã lưu (nếu có preset), Hiển thị cột (nếu bật). */
export function buildFilterDrawerTabs(
  t: Translate,
  presetCount: number | undefined,
  hasColumnSettings = false,
): V2TabItemData[] | undefined {
  if (presetCount === undefined && !hasColumnSettings) return undefined;
  const tabs: V2TabItemData[] = [
    { key: V2FilterDrawerTab.COLUMNS, label: t("v2.table.filterTabColumns") },
  ];
  if (presetCount !== undefined) {
    tabs.push({
      key: V2FilterDrawerTab.PRESETS,
      label: t("v2.table.filterTabPresets"),
      badgeCount: presetCount,
    });
  }
  if (hasColumnSettings) {
    tabs.push({
      key: V2FilterDrawerTab.COLUMN_VISIBILITY,
      label: t("v2.table.filterTabColumnVisibility", "Hiển thị cột"),
    });
  }
  return tabs;
}
