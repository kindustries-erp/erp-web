import React, { useEffect } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2AlertBanner } from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import {
  markNextDrawerFromCanvas,
  useV2DrawerLayerZIndex,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Traceability } from "../../hooks/useV2Traceability";
import { resolveTraceFullscreenZIndex } from "../../utils/traceabilityFullscreenStack";
import {
  countLinkedNodes,
  getSelectableDocTypes,
} from "../../utils/traceability.helper";
import type { TraceabilityNodeType } from "../../types/traceability.type";
import { useTraceabilityDrawerContext } from "../traceability-drawer/V2TraceabilityDrawer";
import { V2TraceToolbar } from "../trace-toolbar";
import { V2TraceViewContent } from "./V2TraceViewContent";
import type { V2DocumentTraceabilityProps } from "./V2DocumentTraceability.type";

/** Sơ đồ chứng từ liên kết hoàn chỉnh: thanh công cụ, ba chế độ xem, và xác nhận gỡ liên kết */
export function V2DocumentTraceability(props: V2DocumentTraceabilityProps) {
  const { t } = useV2Translation();
  const {
    rootId,
    fetchGraph,
    graphData,
    editMode = false,
    allowedDocTypes,
    onLinkedCountChange,
    onAddLink,
    onUnlinkNode,
    onOpenDocument,
    onEditManualSettlement,
  } = props;
  const trace = useV2Traceability({
    rootId,
    fetchGraph,
    graphData,
    editMode,
    onUnlinkNode,
  });
  const {
    graph,
    viewMode,
    direction,
    isFullscreen,
    linkSelectorOpen,
    unlinkingNode,
    unlinkingLoading,
  } = trace;

  const allowEdit = Boolean(editMode);
  const linkTypes: TraceabilityNodeType[] =
    getSelectableDocTypes(allowedDocTypes);
  const canLink = Boolean(allowEdit && onAddLink && linkTypes.length > 0);
  const linkedCount = graph ? countLinkedNodes(graph) : 0;
  const rootDocNo =
    graph?.nodes.find((n) => n.isCurrent || n.id === rootId)?.docNo ||
    undefined;

  useEffect(() => {
    onLinkedCountChange?.(linkedCount);
  }, [linkedCount, onLinkedCountChange]);

  const drawerCtx = useTraceabilityDrawerContext();
  const parentDrawerZIndex = useV2DrawerLayerZIndex();
  const resolvedFullscreenZIndex = resolveTraceFullscreenZIndex({
    propZIndex: props.fullscreenZIndex,
    drawerContextZIndex: drawerCtx.fullscreenZIndex,
    parentDrawerZIndex,
    fullscreenDepth: trace.fullscreenDepth,
  });

  const selectLinkType = (type: TraceabilityNodeType) => {
    trace.setLinkSelectorOpen(false);
    onAddLink?.(undefined, type);
  };

  const handleOpenDocument = onOpenDocument
    ? (node: Parameters<typeof onOpenDocument>[0]) => {
        markNextDrawerFromCanvas();
        onOpenDocument(node);
      }
    : undefined;

  const handleEditManualSettlement = onEditManualSettlement
    ? (node: Parameters<typeof onEditManualSettlement>[0]) => {
        markNextDrawerFromCanvas();
        onEditManualSettlement(node);
      }
    : undefined;

  const content = (
    <div
      data-testid={isFullscreen ? "v2-trace-fullscreen-shell" : undefined}
      className="flex flex-1 flex-col gap-3 min-h-0 h-full"
    >
      <V2TraceToolbar
        linkedCount={linkedCount}
        rootDocNo={rootDocNo}
        canLink={canLink}
        linkTypes={linkTypes}
        linkOpen={linkSelectorOpen}
        onLinkOpenChange={trace.setLinkSelectorOpen}
        onSelectLinkType={selectLinkType}
        viewMode={viewMode}
        onViewModeChange={trace.setViewMode}
        isFullscreen={isFullscreen}
        onToggleFullscreen={trace.toggleFullscreen}
      />

      {trace.error && (
        <V2AlertBanner>{t("v2.traceability.state.error")}</V2AlertBanner>
      )}

      <V2TraceViewContent
        loading={trace.loading}
        graph={graph}
        viewMode={viewMode}
        direction={direction}
        allowEdit={allowEdit}
        isFullscreen={isFullscreen}
        heightClassName={props.heightClassName}
        allowedDocTypes={allowedDocTypes}
        canLink={canLink}
        onToggleDirection={trace.toggleDirection}
        onAddLink={onAddLink}
        onUnlinkNode={trace.requestUnlink}
        onOpenDocument={handleOpenDocument}
        onEditManualSettlement={handleEditManualSettlement}
      />

      <V2ConfirmModal
        open={Boolean(unlinkingNode)}
        onOpenChange={(open) => !open && trace.cancelUnlink()}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        title={t("v2.traceability.unlink.title")}
        message={t("v2.traceability.unlink.message", {
          docNo: unlinkingNode?.docNo ?? "",
        })}
        confirmLabel={t("v2.traceability.unlink.confirm")}
        cancelLabel={t("v2.common.cancel")}
        isLoading={unlinkingLoading}
        onConfirm={trace.confirmUnlink}
        onCancel={trace.cancelUnlink}
      />
    </div>
  );

  // Toàn màn hình dùng V2Modal non-modal (modal={false}) để drawer chi tiết mở chồng lên không bị chặn hoặc đóng fullscreen
  if (isFullscreen) {
    return (
      <V2Modal
        open
        size="screen"
        modal={false}
        disableInteractOutsideClose
        hideCloseButton
        hideOverlay
        style={{ zIndex: resolvedFullscreenZIndex }}
        className="!w-screen !h-screen !max-w-none !max-h-none !rounded-none !border-0"
        bodyClassName="!p-3 !flex !flex-col !flex-1 !min-h-0 !overflow-hidden"
        onOpenChange={(open) => !open && trace.exitFullscreen()}
      >
        {content}
      </V2Modal>
    );
  }
  return content;
}
