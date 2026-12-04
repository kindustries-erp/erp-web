import React, { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { DrawerSectionProps } from "./DrawerSection.type";

export const DrawerSection: React.FC<DrawerSectionProps> = ({
  title,
  titleExtra,
  count,
  collapsible = true,
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  onToggleCollapse,
  fitViewportHeight = false,
  fillHeight = false,
  children,
  className,
  bodyClassName,
  headerClassName,
  hideHeader = false,
  hideTitle = false,
}) => {
  const { t } = useV2Translation();
  const bodyId = useId();
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isCollapsed =
    controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;
  // Thân chỉ cắt nội dung khi thu gọn hoặc đang chạy hiệu ứng; mở xong thì để ô thả xuống `absolute` tràn ra ngoài.
  const [settled, setSettled] = useState(!isCollapsed);
  const [prevCollapsed, setPrevCollapsed] = useState(isCollapsed);
  if (prevCollapsed !== isCollapsed) {
    setPrevCollapsed(isCollapsed);
    setSettled(false);
  }
  useEffect(() => {
    if (isCollapsed || settled) return;
    const timer = window.setTimeout(() => setSettled(true), 350);
    return () => window.clearTimeout(timer);
  }, [isCollapsed, settled]);
  const clipBody = isCollapsed || !settled;

  const isFlexGrow =
    fillHeight || fitViewportHeight || Boolean(className?.includes("flex-1"));

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (collapsible) {
      if (onToggleCollapse) {
        onToggleCollapse();
      } else {
        setInternalCollapsed((prev) => !prev);
      }
    }
  };

  const shouldHideHeader =
    hideHeader || hideTitle || (!title && !titleExtra && !collapsible);

  return (
    <div
      className={cn(
        "relative focus-within:z-10 mb-3 rounded-xl border border-border/50 dark:border-white/[0.06] p-2.5 sm:p-3 transition-all duration-200",
        "bg-[var(--drawer-section-bg,rgba(255,255,255,0.85))] backdrop-blur-[var(--drawer-section-blur,0px)]",
        "shadow-[0_2px_8px_-1px_rgba(0,0,0,0.06),0_1px_4px_-1px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.03)_inset]",
        fitViewportHeight &&
          !isCollapsed &&
          "flex flex-col max-h-none lg:max-h-[calc(100vh-210px)]",
        fillHeight && !isCollapsed && "flex flex-col min-h-0 flex-1",
        isCollapsed && "!h-auto !flex-none !min-h-0 !flex-initial",
        className,
      )}
    >
      {!shouldHideHeader && (
        <div
          className={cn(
            "text-[11px] font-bold text-foreground/80 dark:text-zinc-300 uppercase tracking-[0.06em] pb-[6px] border-b border-border/40 dark:border-white/[0.05] flex justify-between items-center shrink-0",
            !isCollapsed && "mb-[10px]",
            headerClassName,
          )}
        >
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            {collapsible && (
              <V2Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={handleToggle}
                aria-label={
                  isCollapsed
                    ? t("v2.drawer.expandSection", "Mở rộng")
                    : t("v2.drawer.collapseSection", "Thu gọn")
                }
                aria-expanded={!isCollapsed}
                aria-controls={bodyId}
                data-testid="drawer-section-toggle-btn"
                className="p-0.5 -ml-1 text-muted-fg hover:text-foreground shrink-0 cursor-pointer"
              >
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 transition-transform duration-200",
                    isCollapsed ? "-rotate-90" : "rotate-0",
                  )}
                />
              </V2Button>
            )}
            {title && (
              <V2Text
                variant="section-title"
                className="truncate select-text cursor-default"
              >
                {title}
              </V2Text>
            )}
            {typeof count === "number" && (
              <V2Text
                variant="section-title"
                color="muted"
                className="shrink-0 tabular-nums dark:text-teal-400 font-semibold"
              >
                ({count})
              </V2Text>
            )}
          </div>

          {titleExtra && (
            <div className="flex items-center gap-1.5 shrink-0 ml-2">
              {titleExtra}
            </div>
          )}
        </div>
      )}

      {/* Giữ nội dung trong DOM và animate chiều cao (như DrawerSection V1), không unmount khi thu gọn */}
      <div
        id={bodyId}
        data-testid="drawer-section-body-wrapper"
        aria-hidden={isCollapsed}
        {...(isCollapsed ? { inert: "" } : {})}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && !isCollapsed) setSettled(true);
        }}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out",
          isCollapsed
            ? "grid-rows-[0fr] opacity-0 pointer-events-none"
            : "grid-rows-[1fr] opacity-100",
          isFlexGrow && !isCollapsed && "flex-1 flex flex-col min-h-0",
        )}
      >
        <div
          data-testid="drawer-section-body"
          className={cn(
            "min-h-0",
            clipBody || fitViewportHeight
              ? "overflow-hidden"
              : "overflow-visible",
            fitViewportHeight && !isCollapsed && "flex-1 overflow-y-auto",
            isFlexGrow &&
              !fitViewportHeight &&
              !isCollapsed &&
              "flex-1 flex flex-col min-h-0",
            bodyClassName,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
