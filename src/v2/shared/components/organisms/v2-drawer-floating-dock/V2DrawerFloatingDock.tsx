import * as React from "react";
import { ExternalLink, PanelRightOpen, X } from "lucide-react";
import { AppTooltip, V2Button, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { V2PopoverSide } from "@/v2/shared/types/v2-popover.type";
import { cn } from "@/v2/shared/utils/cn";
import { V2_FLOATING_DOCK_CONFIG } from "./V2DrawerFloatingDock.config";
import {
  useFloatingChatLauncher,
  useMinimizedDockItems,
} from "./V2DrawerFloatingDock.hook";
import type { V2DrawerFloatingDockProps } from "./V2DrawerFloatingDock.type";

const MAX_VISIBLE_DOCK_PILLS = V2_FLOATING_DOCK_CONFIG.maxVisiblePills;

/**
 * Cụm nút nổi góc dưới phải hiển thị các Drawer (V2 & V1) đang thu nhỏ.
 * Tự xếp dọc phía trên nút AI Agent (V2FloatingChat) khi cùng xuất hiện trên một trang.
 */
export const V2DrawerFloatingDock: React.FC<V2DrawerFloatingDockProps> = ({
  className,
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const minimizedItems = useMinimizedDockItems();
  const chatLauncher = useFloatingChatLauncher(minimizedItems.length > 0);

  if (minimizedItems.length === 0) return null;

  const visibleItems = minimizedItems.slice(-MAX_VISIBLE_DOCK_PILLS);
  const hiddenCount = Math.max(0, minimizedItems.length - visibleItems.length);

  const positionClass = isMobile
    ? chatLauncher
      ? "right-4 bottom-[calc(env(safe-area-inset-bottom,0px)+9.5rem)]"
      : "right-4 bottom-[calc(env(safe-area-inset-bottom,0px)+5.5rem)]"
    : chatLauncher
      ? chatLauncher === "raised"
        ? "right-6 bottom-40"
        : "right-6 bottom-24"
      : "right-6 bottom-10";

  return (
    <div
      data-testid="v2-drawer-floating-dock"
      role="region"
      aria-label={t("v2.drawer.minimizedDockLabel", "Ngăn kéo đang thu nhỏ")}
      className={cn(
        "fixed z-[440] flex flex-col-reverse items-end gap-2 pointer-events-none",
        positionClass,
        className,
      )}
    >
      {visibleItems.map((entry) => (
        <div
          key={entry.id}
          data-testid={`v2-drawer-dock-pill-${entry.id}`}
          className={cn(
            "pointer-events-auto inline-flex items-center rounded-full border border-primary bg-primary text-primary-fg",
            V2_FLOATING_DOCK_CONFIG.pillHeightClass,
            V2_FLOATING_DOCK_CONFIG.pillGapClass,
            V2_FLOATING_DOCK_CONFIG.pillPaddingClass,
            "shadow-[var(--panel-shadow,0_12px_30px_rgba(15,23,42,0.16))] transition-transform hover:bg-primary/95",
          )}
        >
          <AppTooltip
            content={entry.title}
            side={V2PopoverSide.TOP}
            triggerOnFocus={false}
          >
            <V2Button
              type="button"
              variant="ghost"
              onClick={() => entry.restore(false)}
              aria-label={`${t("v2.drawer.restore", "Khôi phục ngăn kéo")}: ${entry.title}`}
              className={cn(
                "text-primary-fg hover:bg-white/15 hover:text-primary-fg",
                V2_FLOATING_DOCK_CONFIG.restoreBtnClass,
              )}
            >
              <PanelRightOpen
                className={V2_FLOATING_DOCK_CONFIG.restoreIconClass}
                aria-hidden
              />
              <V2Text
                as="span"
                variant="caption"
                weight="medium"
                className={cn(
                  "text-primary-fg",
                  V2_FLOATING_DOCK_CONFIG.titleMaxWidthClass,
                )}
              >
                {entry.title}
              </V2Text>
            </V2Button>
          </AppTooltip>

          {entry.canMaximize && (
            <AppTooltip
              content={t("v2.drawer.openDetailDrawer", "Mở drawer chi tiết")}
              side={V2PopoverSide.TOP}
              triggerOnFocus={false}
            >
              <V2Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => entry.restore(true)}
                aria-label={`${t("v2.drawer.openDetailDrawer", "Mở drawer chi tiết")}: ${entry.title}`}
                className={cn(
                  "text-primary-fg/90 hover:bg-white/20 hover:text-primary-fg",
                  V2_FLOATING_DOCK_CONFIG.actionBtnClass,
                )}
              >
                <ExternalLink
                  className={V2_FLOATING_DOCK_CONFIG.actionIconClass}
                  aria-hidden
                />
              </V2Button>
            </AppTooltip>
          )}

          {entry.canClose && (
            <AppTooltip
              content={t("v2.drawer.closeDrawer", "Đóng")}
              side={V2PopoverSide.TOP}
              triggerOnFocus={false}
            >
              <V2Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => entry.close()}
                aria-label={`${t("v2.drawer.closeDrawer", "Đóng")}: ${entry.title}`}
                className={cn(
                  "text-primary-fg/90 hover:bg-white/20 hover:text-primary-fg",
                  V2_FLOATING_DOCK_CONFIG.actionBtnClass,
                )}
              >
                <X
                  className={V2_FLOATING_DOCK_CONFIG.actionIconClass}
                  aria-hidden
                />
              </V2Button>
            </AppTooltip>
          )}
        </div>
      ))}

      {hiddenCount > 0 && (
        <div className="pointer-events-auto rounded-full border border-border bg-surface px-2.5 py-1 shadow-sm">
          <V2Text variant="caption" className="font-medium text-muted-fg">
            +{hiddenCount}
          </V2Text>
        </div>
      )}
    </div>
  );
};

V2DrawerFloatingDock.displayName = "V2DrawerFloatingDock";
