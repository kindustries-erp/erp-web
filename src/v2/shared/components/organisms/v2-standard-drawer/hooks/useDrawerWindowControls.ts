import { useState, useCallback, useId } from "react";
import { useV2DrawerSlot } from "@/v2/shared/context/V2DrawerSlotContext";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { useDrawerResize } from "./useDrawerResize";
import { useDrawerDockSync } from "./useDrawerDockSync";
import type { V2StandardDrawerProps } from "../V2StandardDrawer.type";

export function useDrawerWindowControls(
  props: V2StandardDrawerProps,
  requestClose: () => void,
) {
  const instanceUid = useId();
  const slotKey = useV2DrawerSlot();
  const drawerId = slotKey
    ? `${slotKey}::${instanceUid}`
    : `${props.id || "v2-drawer"}::${instanceUid}`;

  // Fullscreen
  const [internalFullscreen, setInternalFullscreen] = useState(false);
  const isFullscreen = props.isFullscreen ?? internalFullscreen;
  const setFullscreen = useCallback(
    (nextVal: boolean) => {
      if (props.isFullscreen === undefined) setInternalFullscreen(nextVal);
      props.onFullscreenChange?.(nextVal);
    },
    [props.isFullscreen, props.onFullscreenChange],
  );
  const toggleFullscreen = useCallback(
    () => setFullscreen(!isFullscreen),
    [isFullscreen, setFullscreen],
  );

  // Pin chỉ áp dụng cho Mini View, không áp dụng trên Full Drawer
  const isPinned = false;
  const togglePin = useCallback(() => {}, []);

  // Minimize
  const [internalMinimized, setInternalMinimized] = useState(false);
  const isMinimized = props.open && (props.isMinimized ?? internalMinimized);
  const setMinimized = useCallback(
    (nextVal: boolean) => {
      if (props.isMinimized === undefined) setInternalMinimized(nextVal);
      props.onMinimizeChange?.(nextVal);
    },
    [props.isMinimized, props.onMinimizeChange],
  );
  const minimize = useCallback(() => setMinimized(true), [setMinimized]);
  const restore = useCallback(
    (maximize?: boolean) => {
      setMinimized(false);
      if (maximize) setFullscreen(true);
    },
    [setMinimized, setFullscreen],
  );

  // Resize
  const enableResize = props.enableResize ?? true;
  const resize = useDrawerResize({
    drawerId: props.id,
    enabled: enableResize && props.open && !isMinimized,
    isFullscreen,
    controlledWidthPx: props.widthPx,
    onWidthChange: props.onWidthChange,
  });

  const titleStr = typeof props.title === "string" ? props.title : "Ngăn kéo";
  const subtitleStr =
    typeof props.subtitle === "string" ? props.subtitle : undefined;

  useDrawerDockSync({
    id: drawerId,
    open: props.open,
    title: titleStr,
    subtitle: subtitleStr,
    source: "v2",
    isMinimized,
    isPinned,
    isFullscreen,
    customWidthPx: resize.widthPx,
    restore,
    close: requestClose,
    togglePin,
  });

  const enableMiniView =
    (props.enableMiniView ?? true) &&
    props.mode !== "edit" &&
    Boolean(props.miniView || props.id);

  const switchToMiniView = useCallback(() => {
    const autoTabs = props.tabs
      ?.filter((tab): tab is typeof tab & { key: string } => Boolean(tab.key))
      .map((tab) => ({
        key: tab.key,
        label: typeof tab.label === "string" ? tab.label : tab.key,
      }));
    const mv = props.miniView;
    useV2MiniViewStore.getState().openMiniView({
      docType: mv?.docType ?? "generic",
      recordId: mv?.recordId ?? (props.id || drawerId),
      title: mv?.title ?? titleStr,
      subtitle: mv?.subtitle ?? subtitleStr,
      statusLabel: mv?.statusLabel,
      isPinned: mv?.isPinned ?? false,
      snapshot: mv?.snapshot,
      tabs: mv?.tabs ?? autoTabs,
      extraProps: mv?.extraProps,
      renderStats: mv?.renderStats,
      renderPopover: mv?.renderPopover,
      statsLayout: mv?.statsLayout,
      onOpenFull: mv?.onOpenFull,
    });
    props.onClose();
  }, [drawerId, props, subtitleStr, titleStr]);

  return {
    drawerId,
    isFullscreen,
    toggleFullscreen,
    isPinned,
    togglePin,
    enablePin: false,
    isMinimized,
    minimize,
    restore,
    enableMinimize: props.enableMinimize ?? false,
    enableMiniView,
    switchToMiniView,
    enableResize,
    customWidthPx: resize.widthPx,
    isResizing: resize.isResizing,
    handleResizePointerDown: resize.handlePointerDown,
    handleResizeDoubleClick: resize.handleDoubleClick,
  };
}
