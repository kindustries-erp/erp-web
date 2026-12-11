/**
 * Cấu hình kích thước và khoảng cách chuẩn cho cụm nút nổi Drawer thu nhỏ (V2DrawerFloatingDock).
 */
export const V2_FLOATING_DOCK_CONFIG = {
  maxVisiblePills: 3,
  pillHeightClass: "h-8",
  pillPaddingClass: "pl-2.5 pr-1",
  pillGapClass: "gap-0.5",
  restoreBtnClass: "h-6 px-1.5 gap-1.5 min-w-0 rounded-full",
  restoreIconClass: "h-3.5 w-3.5 shrink-0",
  titleMaxWidthClass: "max-w-[130px] sm:max-w-[170px] truncate",
  actionBtnClass: "h-6 w-6 rounded-full",
  actionIconClass: "h-3 w-3",
} as const;
