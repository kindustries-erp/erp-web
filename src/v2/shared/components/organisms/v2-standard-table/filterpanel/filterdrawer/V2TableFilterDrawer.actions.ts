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
  /** Mở form lưu bộ lọc; undefined thì khóa nút */
  onSave?: () => void;
  /** Bảng có bật bộ lọc đã lưu */
  canSaveFilters?: boolean;
  onResetLayout?: () => void;
  isCustomized?: boolean;
  t: Translate;
}

/** Footer của drawer lọc & cài đặt: Khôi phục (tab Hiển thị cột) hoặc Xóa tất cả (bên trái), Lưu bộ lọc và Áp dụng / Đóng */
export function buildFilterDrawerActions({
  tab,
  activeCount,
  onReset,
  onClose,
  onApply,
  onSave,
  canSaveFilters = false,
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
      label: t("v2.table.clearAll", "Xóa tất cả"),
      onClick: onReset,
      disabled: activeCount === 0,
      variant: "outline",
      align: "left",
    },
    ...(canSaveFilters
      ? [
          {
            label: t("v2.table.saveCurrentFilter", "Lưu bộ lọc"),
            onClick: onSave,
            disabled: !onSave,
            variant: "outline" as const,
            align: "right" as const,
          },
        ]
      : []),
    {
      label: showApply
        ? t("v2.table.apply", "Áp dụng")
        : t("v2.table.filterDone", "Đóng"),
      onClick: showApply ? onApply : onClose,
      primary: true,
      variant: "primary",
      align: "right",
    },
  ];
}

/** Tab của drawer cài đặt bảng: Bộ lọc và Chế độ xem (khi bật cấu hình cột). */
export function buildFilterDrawerTabs(
  t: Translate,
  hasColumnSettings = false,
  activeFilterCount = 0,
): V2TabItemData[] | undefined {
  if (!hasColumnSettings) return undefined;
  return [
    {
      key: V2FilterDrawerTab.COLUMNS,
      label: t("v2.table.filterTabFilters", "Bộ lọc"),
      badgeCount: activeFilterCount > 0 ? activeFilterCount : undefined,
    },
    {
      key: V2FilterDrawerTab.COLUMN_VISIBILITY,
      label: t("v2.table.filterTabViews", "Chế độ xem"),
    },
  ];
}
