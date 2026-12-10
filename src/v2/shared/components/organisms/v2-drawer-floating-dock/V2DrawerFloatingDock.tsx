import * as React from "react";
import { Maximize2, PanelRightOpen, X } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { cn } from "@/v2/shared/utils/cn";
import {
  useHasFloatingChatLauncher,
  useMinimizedDockItems,
} from "./V2DrawerFloatingDock.hook";
import type { V2DrawerFloatingDockProps } from "./V2DrawerFloatingDock.type";

const MAX_VISIBLE_DOCK_PILLS = 3;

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
  const hasChatLauncher = useHasFloatingChatLauncher(minimizedItems.length > 0);

  if (minimizedItems.length === 0) return null;

  const visibleItems = minimizedItems.slice(-MAX_VISIBLE_DOCK_PILLS);
  const hiddenCount = Math.max(0, minimizedItems.length - visibleItems.length);

  const positionClass = isMobile
    ? hasChatLauncher
      ? "right-4 bottom-[calc(env(safe-area-inset-bottom,0px)+9.5rem)]"
      : "right-4 bottom-[calc(env(safe-area-inset-bottom,0px)+5.5rem)]"
    : hasChatLauncher
      ? "right-6 bottom-24"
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
            "pointer-events-auto inline-flex h-11 items-center gap-1 rounded-full border border-primary bg-primary text-primary-fg pl-3 pr-1.5",
            "shadow-[var(--panel-shadow,0_12px_30px_rgba(15,23,42,0.16))] transition-transform hover:bg-primary/95",
          )}
        >
          <V2Button
            type="button"
            variant="ghost"
            onClick={() => entry.restore(false)}
            aria-label={`${t("v2.drawer.restore", "Khôi phục ngăn kéo")}: ${entry.title}`}
            title={entry.title}
            className="h-8 px-1.5 text-primary-fg hover:bg-white/15 hover:text-primary-fg rounded-full gap-2 min-w-0"
          >
            <PanelRightOpen className="h-4 w-4 shrink-0" aria-hidden />
            <V2Text
              as="span"
              variant="caption"
              weight="medium"
              className="max-w-[160px] sm:max-w-[200px] truncate text-primary-fg"
            >
              {entry.title}
            </V2Text>
          </V2Button>

          {entry.canMaximize && (
            <V2Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => entry.restore(true)}
              aria-label={`${t("v2.drawer.restoreMaximize", "Mở rộng toàn màn hình")}: ${entry.title}`}
              title={t("v2.drawer.restoreMaximize", "Mở rộng toàn màn hình")}
              className="h-7 w-7 rounded-full text-primary-fg/90 hover:bg-white/20 hover:text-primary-fg"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden />
            </V2Button>
          )}

          {entry.canClose && (
            <V2Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => entry.close()}
              aria-label={`${t("v2.drawer.closeDrawer", "Đóng")}: ${entry.title}`}
              title={t("v2.drawer.closeDrawer", "Đóng")}
              className="h-7 w-7 rounded-full text-primary-fg/90 hover:bg-white/20 hover:text-primary-fg"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </V2Button>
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
