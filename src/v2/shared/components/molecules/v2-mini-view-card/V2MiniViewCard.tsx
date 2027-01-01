import * as React from "react";
import { useCanReadMiniViewDoc } from "@/v2/shared/context/miniViewPermissions";
import { useMiniViewAdapterForType } from "@/v2/shared/context/V2MiniViewRegistryContext";
import { useMiniCardTransform } from "@/v2/shared/hooks/useMiniCardTransform";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  getMiniViewMaxHeight,
  useV2MiniViewStore,
} from "@/v2/shared/stores/useV2MiniViewStore";
import { cn } from "@/v2/shared/utils/cn";
import { V2MiniViewBody } from "./V2MiniViewBody";
import type { V2MiniViewCardProps } from "./V2MiniViewCard.type";
import { V2MiniViewHeader } from "./V2MiniViewHeader";

export const V2MiniViewCard: React.FC<V2MiniViewCardProps> = ({
  entry,
  useAdapter,
  extraProps,
  renderStats,
  renderPopover,
  statsLayout,
  canOpenFullDrawer,
  className,
  icon,
}) => {
  const { t } = useV2Translation();
  const effectiveEntry = React.useMemo(
    () =>
      extraProps
        ? { ...entry, extraProps: { ...entry.extraProps, ...extraProps } }
        : entry,
    [entry, extraProps],
  );
  const contextAdapter = useMiniViewAdapterForType(effectiveEntry.docType);
  const resolved = (useAdapter ?? contextAdapter)(effectiveEntry);
  const rbacAllowed = useCanReadMiniViewDoc(effectiveEntry.docType);
  const allowOpenFull = canOpenFullDrawer ?? rbacAllowed;

  const togglePin = useV2MiniViewStore((s) => s.togglePinMiniView);
  const minimize = useV2MiniViewStore((s) => s.minimizeMiniView);
  const close = useV2MiniViewStore((s) => s.closeMiniView);
  const bringToFront = useV2MiniViewStore((s) => s.bringToFront);
  const updateBounds = useV2MiniViewStore((s) => s.updateBounds);

  const { cardRef, isTransforming, startDrag, startResize } =
    useMiniCardTransform({
      bounds: {
        x: effectiveEntry.x,
        y: effectiveEntry.y,
        width: effectiveEntry.width,
        height: effectiveEntry.height,
      },
      maxHeight: getMiniViewMaxHeight(effectiveEntry.docType),
      onCommitBounds: (next) => updateBounds(effectiveEntry.instanceId, next),
      onFocus: () => bringToFront(effectiveEntry.instanceId),
    });

  const title = resolved.title || effectiveEntry.title;
  const subtitle = resolved.subtitle ?? effectiveEntry.subtitle;
  const statusLabel = resolved.statusLabel ?? effectiveEntry.statusLabel;
  const rawOpenFullHandler = allowOpenFull
    ? (resolved.onOpenFullDrawer ?? effectiveEntry.onOpenFull)
    : undefined;
  const openFullHandler = rawOpenFullHandler
    ? (tabKey?: string) => {
        close(effectiveEntry.instanceId);
        rawOpenFullHandler(tabKey);
      }
    : undefined;

  return (
    <div
      ref={cardRef}
      data-testid={`v2-mini-view-card-${effectiveEntry.instanceId}`}
      data-pinned={effectiveEntry.isPinned ? "true" : "false"}
      onPointerDown={() => bringToFront(effectiveEntry.instanceId)}
      style={{
        transform: `translate3d(${effectiveEntry.x}px, ${effectiveEntry.y}px, 0)`,
        width: `${effectiveEntry.width}px`,
        height:
          effectiveEntry.height !== null
            ? `${effectiveEntry.height}px`
            : undefined,
        zIndex: effectiveEntry.zIndex,
      }}
      className={cn(
        "fixed top-0 left-0 flex flex-col rounded-xl bg-card text-card-foreground pointer-events-auto",
        "border shadow-lg",
        effectiveEntry.isPinned
          ? "border-primary/60 ring-1 ring-primary/25"
          : "border-border",
        isTransforming && "select-none",
        className,
      )}
    >
      <V2MiniViewHeader
        title={title}
        subtitle={subtitle}
        statusLabel={statusLabel}
        icon={resolved.icon ?? icon}
        isPinned={effectiveEntry.isPinned}
        onDragStart={startDrag}
        onTogglePin={() => togglePin(effectiveEntry.instanceId)}
        onMinimize={() => minimize(effectiveEntry.instanceId)}
        onClose={() => close(effectiveEntry.instanceId)}
      />

      <V2MiniViewBody
        entry={effectiveEntry}
        data={{
          ...resolved,
          tabs: resolved.tabs ?? effectiveEntry.tabs,
          renderStats:
            renderStats ?? resolved.renderStats ?? effectiveEntry.renderStats,
          renderPopover:
            renderPopover ??
            resolved.renderPopover ??
            effectiveEntry.renderPopover,
          statsLayout:
            statsLayout ?? resolved.statsLayout ?? effectiveEntry.statsLayout,
          onOpenFullDrawer: openFullHandler,
        }}
        fallbackTitle={effectiveEntry.title}
        zIndex={effectiveEntry.zIndex}
        onOpenFullDrawer={openFullHandler}
      />

      {/* Các mép & góc kéo resize ở 60fps */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={t(
          "v2.miniView.resizeHandle",
          "Kéo để đổi kích thước Mini View",
        )}
        onPointerDown={(e) => startResize("left", e)}
        className="absolute inset-y-2 left-0 w-1.5 cursor-ew-resize"
      />
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={t(
          "v2.miniView.resizeHandle",
          "Kéo để đổi kích thước Mini View",
        )}
        onPointerDown={(e) => startResize("right", e)}
        className="absolute inset-y-2 right-0 w-1.5 cursor-ew-resize"
      />
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label={t(
          "v2.miniView.resizeHandle",
          "Kéo để đổi kích thước Mini View",
        )}
        onPointerDown={(e) => startResize("bottom", e)}
        className="absolute inset-x-2 bottom-0 h-1.5 cursor-ns-resize"
      />
      <div
        data-testid="v2-mini-view-resize-corner"
        onPointerDown={(e) => startResize("bottom-right", e)}
        className="absolute right-0 bottom-0 h-3 w-3 cursor-nwse-resize"
      />
    </div>
  );
};
