import React from "react";
import { V2DrawerSheet } from "@/v2/shared/components/molecules/v2-drawer-sheet";
import { DrawerHeader } from "@/v2/shared/components/molecules/v2-drawer-header";
import { DrawerFooter } from "@/v2/shared/components/molecules/v2-drawer-footer";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { DrawerRelatedDeck } from "@/v2/shared/components/molecules/v2-drawer-related-deck";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2DrawerResizeHandle } from "@/v2/shared/components/atoms/v2-drawer-resize-handle";
import { DrawerConfirmCloseModal } from "../confirm-modal";
import { DrawerStateGuard } from "../state-guard";
import { DrawerDesktopColumns } from "../desktop-columns";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { useStandardDrawer } from "../hooks/V2StandardDrawer.hook";
import { V2DrawerLayerProvider } from "@/v2/shared/context/V2DrawerLayerContext";
import type { V2StandardDrawerProps } from "../V2StandardDrawer.type";

export const V2StandardDrawerDesktop: React.FC<V2StandardDrawerProps> = (
  props,
) => {
  const { t } = useV2Translation();
  const h = useStandardDrawer(props);
  const childrenCtx = {
    activeTabKey: h.activeTabKey,
    activeLeftTabKey: h.activeLeftTabKey,
    activeRightTabKey: h.activeRightTabKey,
  };
  const resolvedChildren =
    typeof props.children === "function"
      ? props.children(childrenCtx)
      : props.children;
  const mainContent =
    h.activeLeftTabItem?.content ||
    h.activeTabItem?.content ||
    props.leftPanel ||
    resolvedChildren;
  const hasRelated = Boolean(
    props.bottomPanel || (props.relatedTabs && props.relatedTabs.length > 0),
  );
  const drawerTitle =
    typeof props.title === "string"
      ? `${props.title} ${t("v2.modal.defaultTitle", "Hộp thoại")}`
      : t("v2.modal.defaultTitle", "Hộp thoại");
  const effectiveZIndex = h.isFullscreen ? Math.max(660, h.zIndex) : h.zIndex;

  return (
    <V2DrawerLayerProvider zIndex={effectiveZIndex}>
      <V2DrawerSheet
        open={props.open}
        modal={props.modal}
        hideOverlay={h.isPinned}
        isOverlayTransparent={h.isUnderlying}
        preventOutsideClose={h.isPinned}
        disableEscapeDismiss
        isMinimized={h.isMinimized}
        onPointerDown={() => {
          if (h.isPinned && !h.isTopmost) h.bringToFront();
        }}
        onRequestClose={h.requestClose}
        side={h.isFullscreen ? "fullscreen" : "floating"}
        title={drawerTitle}
        className={cn(
          "p-0 flex flex-col overflow-hidden",
          h.isResizing
            ? "transition-none"
            : "transition-all duration-300 ease-out",
          h.sizeClass,
          props.panelClassName,
          props.className,
        )}
        style={{
          zIndex: effectiveZIndex,
          width:
            !h.isFullscreen && h.customWidthPx !== null
              ? `${h.customWidthPx}px`
              : undefined,
          minWidth:
            !h.isFullscreen && h.customWidthPx !== null ? "360px" : undefined,
          maxWidth:
            !h.isFullscreen && h.customWidthPx !== null
              ? "calc(100vw - 48px)"
              : undefined,
          transform:
            !h.isFullscreen && h.desktopShiftPx > 0
              ? `translateX(-${h.desktopShiftPx}px)`
              : undefined,
        }}
        overlayStyle={{
          zIndex: effectiveZIndex - 1,
        }}
      >
        {h.enableResize && !h.isFullscreen && (
          <V2DrawerResizeHandle
            isResizing={h.isResizing}
            onPointerDown={h.handleResizePointerDown}
            onDoubleClick={h.handleResizeDoubleClick}
            ariaLabel={t(
              "v2.drawer.resizeHandle",
              "Kéo để đổi chiều rộng (nhấp đúp để đặt lại)",
            )}
          />
        )}
        <DrawerHeader
          title={props.title}
          titleExtra={props.titleExtra}
          headerNav={props.headerNav}
          subtitle={props.subtitle}
          icon={props.icon}
          onClose={h.requestClose}
          onToggleEdit={props.onToggleEdit}
          onCancelEdit={h.requestCancelEdit}
          isEditing={props.mode === "edit"}
          enableFullscreen={h.enableFullscreen}
          isFullscreen={h.isFullscreen}
          onToggleFullscreen={h.toggleFullscreen}
          enablePin={h.enablePin}
          isPinned={h.isPinned}
          onTogglePin={h.togglePin}
          enableMinimize={h.enableMinimize}
          onMinimize={h.minimize}
          enableMiniView={h.enableMiniView}
          onSwitchToMiniView={h.switchToMiniView}
          collapsibleRightPanel={
            h.collapsibleRightPanel &&
            Boolean(h.activeRightPanel) &&
            !h.activeTabItem?.hideRightPanel
          }
          isRightPanelCollapsed={h.isRightPanelCollapsed}
          onToggleRightPanel={h.toggleRightPanel}
          closeAriaLabel={props.closeAriaLabel}
          isScrolledTop={h.isScrolledTop}
        />

        {props.tabs && props.tabs.length > 0 && (
          <V2TabBar
            variant={V2TabBarVariant.HEADER}
            tabs={props.tabs}
            activeTabKey={h.activeTabKey}
            onTabChange={h.handleTabChange}
            extra={props.tabBarExtra ?? h.activeTabItem?.headerExtra}
          />
        )}

        <div
          ref={h.scrollContainerRef}
          className={cn(
            "flex-1 overflow-y-auto min-h-0 flex flex-col p-3 sm:p-4 md:p-[18px]",
            props.bodyClassName,
          )}
        >
          <DrawerStateGuard loading={props.loading} error={props.error}>
            {/* shrink-0: vùng cuộn flex-col không được co nội dung lại; fillHeight thì nội dung giãn hết chiều cao */}
            <V2Stack
              gap="md"
              className={
                props.fillHeight ? "flex-1 min-h-0 flex flex-col" : "shrink-0"
              }
            >
              <DrawerDesktopColumns
                props={props}
                h={h}
                mainContent={mainContent}
              />
              {hasRelated && (
                <DrawerRelatedDeck
                  tabs={props.relatedTabs}
                  defaultTabKey={props.defaultRelatedTabKey}
                  defaultCollapsed={props.defaultRelatedCollapsed}
                  customContent={props.bottomPanel}
                  customTitle={props.bottomPanelTitle}
                  onTabChange={props.onRelatedTabChange}
                  cardClassName={props.deckCardClassName}
                />
              )}
            </V2Stack>
          </DrawerStateGuard>
        </div>

        <DrawerFooter
          actions={props.actions}
          actionGroups={props.actionGroups}
          actionDropdownItems={props.actionDropdownItems}
          actionDropdownTriggerLabel={props.actionDropdownTriggerLabel}
          footerLeft={props.footerLeft}
          isScrolledBottom={h.isScrolledBottom}
        />
      </V2DrawerSheet>

      <DrawerConfirmCloseModal
        open={h.showConfirmClose}
        intent={h.confirmIntent}
        onConfirm={h.confirmClose}
        onCancel={h.cancelClose}
      />
    </V2DrawerLayerProvider>
  );
};
