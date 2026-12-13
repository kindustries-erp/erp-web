import React from "react";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { cn } from "@/v2/shared/utils/cn";
import type { useStandardDrawer } from "../hooks/V2StandardDrawer.hook";
import type { V2StandardDrawerProps } from "../V2StandardDrawer.type";

interface DrawerDesktopColumnsProps {
  props: V2StandardDrawerProps;
  h: ReturnType<typeof useStandardDrawer>;
  mainContent: React.ReactNode;
}

export const DrawerDesktopColumns: React.FC<DrawerDesktopColumnsProps> = ({
  props,
  h,
  mainContent,
}) => {
  const hasRightPanel =
    h.effectiveLayout === "2-columns" && Boolean(h.activeRightPanel);
  const isRightCollapsed =
    h.isRightPanelCollapsed || Boolean(h.activeTabItem?.hideRightPanel);

  const wide = !!props.wideRightPanel && hasRightPanel && !isRightCollapsed;

  const subTabVariant = props.subTabVariant ?? V2TabBarVariant.UNDERLINE;

  return (
    <div
      className={cn(
        "flex flex-col lg:flex-row items-start w-full relative transition-all duration-300 ease-in-out",
        props.fillHeight && "flex-1 min-h-0 items-stretch",
        hasRightPanel && !isRightCollapsed ? "gap-4 lg:gap-6" : "gap-0",
      )}
    >
      <V2Stack
        gap="sm"
        className={cn(
          "flex-1 min-w-0 w-full sm:gap-4",
          wide && "lg:flex-none lg:w-80 xl:w-88 2xl:w-96",
          props.fillHeight && "min-h-0 flex flex-col",
        )}
      >
        {props.leftTabs && props.leftTabs.length > 0 && (
          <V2TabBar
            variant={subTabVariant}
            tabs={props.leftTabs}
            activeTabKey={h.activeLeftTabKey}
            onTabChange={h.handleLeftTabChange}
            extra={props.leftTabExtra}
          />
        )}
        <div
          key={h.activeTabKey || "tab-content"}
          className={cn(
            "w-full min-w-0 animate-in fade-in-50 duration-200",
            props.fillHeight && "flex-1 min-h-0 flex flex-col",
          )}
        >
          {mainContent}
        </div>
      </V2Stack>
      {hasRightPanel && (
        <V2Stack
          gap="sm"
          data-testid="drawer-desktop-right-panel"
          aria-hidden={isRightCollapsed}
          className={cn(
            wide ? "min-w-0 lg:flex-1" : "shrink-0",
            "sm:gap-4 transition-all duration-300 ease-in-out overflow-x-hidden",
            props.fillHeight && "overflow-y-auto max-h-full scrollbar-thin",
            props.stickyRightPanel && "lg:sticky lg:top-0",
            isRightCollapsed
              ? "w-0 lg:w-0 opacity-0 overflow-hidden !p-0 !m-0 pointer-events-none"
              : cn("w-full opacity-100", !wide && "lg:w-72 xl:w-80 2xl:w-88"),
          )}
        >
          <V2Stack
            gap="sm"
            className="w-full min-w-0 lg:min-w-[280px] sm:gap-4"
          >
            {props.rightTabs && props.rightTabs.length > 0 && (
              <V2TabBar
                variant={subTabVariant}
                tabs={props.rightTabs}
                activeTabKey={h.activeRightTabKey}
                onTabChange={h.handleRightTabChange}
                extra={props.rightTabExtra}
              />
            )}
            {h.activeRightPanel}
          </V2Stack>
        </V2Stack>
      )}
    </div>
  );
};
