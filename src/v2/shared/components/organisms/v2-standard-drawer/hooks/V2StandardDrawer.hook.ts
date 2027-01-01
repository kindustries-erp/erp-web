import { useState, useEffect, useCallback, useMemo } from "react";
import { isEscapeClaimed } from "@/v2/shared/utils/escapeLayer";
import { useV2DrawerStack, bringDrawerToFront } from "../utils/v2DrawerStack";
import { useTabControl } from "../utils/v2TabControl";
import { useDrawerScrollShadow } from "./useDrawerScrollShadow";
import { useDrawerWindowControls } from "./useDrawerWindowControls";
import {
  V2_DRAWER_SIZE_CLASSES,
  type V2StandardDrawerProps,
  V2DrawerLayout,
  type V2DrawerLayoutType,
  V2DrawerSize,
} from "../V2StandardDrawer.type";

export function useStandardDrawer(props: V2StandardDrawerProps) {
  const {
    open,
    tabs,
    confirmOnClose = false,
    confirmOnCancelEdit = false,
    onClose,
    onCancelEdit,
  } = props;
  const size =
    props.size ??
    (props.layout === "1-column" ? V2DrawerSize.SM : V2DrawerSize.XL);

  // 1. Top Header Tabs
  const firstHeaderKey = tabs?.[0]?.key ?? tabs?.[0]?.id ?? "details";
  const [activeTabKey, handleTabChange] = useTabControl(
    props.activeTabKey,
    props.defaultTabKey || firstHeaderKey,
    props.onTabChange,
  );
  const activeTabItem = useMemo(
    () => tabs?.find((t) => (t.key ?? t.id) === activeTabKey),
    [tabs, activeTabKey],
  );

  // 2. Left Sub-Tabs
  const firstLeftKey = props.leftTabs?.[0]?.key ?? props.leftTabs?.[0]?.id;
  const [activeLeftTabKey, handleLeftTabChange] = useTabControl(
    props.activeLeftTabKey,
    props.defaultLeftTabKey || firstLeftKey,
    props.onLeftTabChange,
  );
  const activeLeftTabItem = useMemo(
    () => props.leftTabs?.find((t) => (t.key ?? t.id) === activeLeftTabKey),
    [props.leftTabs, activeLeftTabKey],
  );

  const firstRightKey = props.rightTabs?.[0]?.key ?? props.rightTabs?.[0]?.id;
  const [activeRightTabKey, handleRightTabChange] = useTabControl(
    props.activeRightTabKey,
    props.defaultRightTabKey || firstRightKey,
    props.onRightTabChange,
  );
  const activeRightTabItem = useMemo(
    () => props.rightTabs?.find((t) => (t.key ?? t.id) === activeRightTabKey),
    [props.rightTabs, activeRightTabKey],
  );
  const activeRightPanel =
    activeRightTabItem?.content ??
    activeTabItem?.rightPanel ??
    props.rightPanel;

  const [confirmAction, setConfirmAction] = useState<
    "close" | "cancelEdit" | null
  >(null);
  const showConfirmClose = confirmAction !== null;
  const requestClose = useCallback(() => {
    if (confirmOnClose) setConfirmAction("close");
    else onClose();
  }, [confirmOnClose, onClose]);
  const requestCancelEdit = useCallback(() => {
    if (!onCancelEdit) return;
    if (confirmOnCancelEdit) setConfirmAction("cancelEdit");
    else onCancelEdit();
  }, [confirmOnCancelEdit, onCancelEdit]);

  const win = useDrawerWindowControls(props, requestClose);

  // Multi-drawer stack coordination (dùng win.drawerId duy nhất theo instance, bỏ qua khi đang thu nhỏ)
  const stack = useV2DrawerStack(win.drawerId, open && !win.isMinimized, {
    stackOffsetPx: props.stackOffsetPx,
    disableStackOffset: props.disableStackOffset || win.isFullscreen,
    baseZIndex: props.baseZIndex,
    isFullscreen: win.isFullscreen,
  });

  // Right panel collapsible
  const [internalRightCollapsed, setInternalRightCollapsed] = useState(false);
  const isRightPanelCollapsed =
    props.isRightPanelCollapsed ?? internalRightCollapsed;
  const toggleRightPanel = useCallback(() => {
    const nextVal = !isRightPanelCollapsed;
    if (props.isRightPanelCollapsed === undefined)
      setInternalRightCollapsed(nextVal);
    props.onRightPanelCollapseChange?.(nextVal);
  }, [
    props.isRightPanelCollapsed,
    isRightPanelCollapsed,
    props.onRightPanelCollapseChange,
  ]);

  // Esc Key Handler: Only topmost visible drawer listens; pinned drawer ignores Esc except exiting fullscreen
  useEffect(() => {
    if (!open || win.isMinimized || !stack.isTopmost) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Lớp nổi phía trên (hộp thoại, popover, menu) đã nhận phím này.
      if (e.key === "Escape" && !isEscapeClaimed(e)) {
        e.preventDefault();
        e.stopPropagation();
        if (showConfirmClose) setConfirmAction(null);
        else if (win.isFullscreen) win.toggleFullscreen();
        else if (!win.isPinned) requestClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    open,
    win.isMinimized,
    win.isFullscreen,
    win.isPinned,
    win.toggleFullscreen,
    stack.isTopmost,
    showConfirmClose,
    requestClose,
  ]);

  // Scroll detection
  const { scrollContainerRef, isScrolledTop, isScrolledBottom, checkScroll } =
    useDrawerScrollShadow(open && !win.isMinimized, props.disableScrollShadow);

  const effectiveLayout: V2DrawerLayoutType =
    props.layout ||
    (size === V2DrawerSize.SM || size === V2DrawerSize.MD
      ? V2DrawerLayout.ONE_COLUMN
      : V2DrawerLayout.TWO_COLUMNS);

  const sizeClass = win.isFullscreen
    ? "w-screen h-dvh max-w-none rounded-none border-0"
    : V2_DRAWER_SIZE_CLASSES[size] || V2_DRAWER_SIZE_CLASSES[V2DrawerSize.XL];

  return {
    activeTabKey,
    handleTabChange,
    activeTabItem,
    activeLeftTabKey,
    handleLeftTabChange,
    activeLeftTabItem,
    activeRightTabKey,
    handleRightTabChange,
    activeRightTabItem,
    activeRightPanel,
    ...win,
    enableFullscreen: props.enableFullscreen ?? effectiveLayout === "2-columns",
    isRightPanelCollapsed,
    toggleRightPanel,
    collapsibleRightPanel:
      (props.collapsibleRightPanel ?? true) && effectiveLayout === "2-columns",
    effectiveLayout,
    sizeClass,
    showConfirmClose,
    confirmIntent: confirmAction ?? "close",
    requestClose,
    requestCancelEdit: onCancelEdit ? requestCancelEdit : undefined,
    confirmClose: () => {
      const intent = confirmAction;
      setConfirmAction(null);
      if (intent === "cancelEdit") onCancelEdit?.();
      else onClose();
    },
    cancelClose: () => setConfirmAction(null),
    scrollContainerRef,
    isScrolledTop,
    isScrolledBottom,
    checkScroll,
    stack,
    depth: stack.depth,
    isTopmost: stack.isTopmost,
    isUnderlying: stack.isUnderlying,
    desktopShiftPx: stack.desktopShiftPx,
    mobileTopOffsetPx: stack.mobileTopOffsetPx,
    zIndex: stack.zIndex,
    bringToFront: () => bringDrawerToFront(win.drawerId),
  };
}
