import * as React from "react";
import type { MiniViewAdapterHook } from "@/v2/shared/components/molecules/v2-mini-view-card";
import {
  TraceabilityCanvasVariant,
  TraceabilityLayoutDirection,
  V2TraceabilityCanvas,
  openErpDocument,
  type TraceabilityNode,
} from "@/v2/shared/components/organisms/v2-document-traceability";
import { V2Text } from "@/v2/shared/components/atoms";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { useCaseTraceabilityQuery } from "@/v2/modules/cases-garage";
import { useTraceabilityGraphQuery } from "@/v2/modules/bank-statements";
import { useMiniViewLabels } from "./miniViewAdapter.helper";

/**
 * Adapter cho Mini View Sơ đồ chứng từ liên kết (`traceability_canvas`):
 * tải đồ thị liên kết theo `extraProps.sourceType` ("garage_case" | "cash_transaction")
 * và hiển thị `V2TraceabilityCanvas` chế độ `MINIMALIST` với nút mở Full Drawer Canvas.
 */
export const useTraceabilityMiniAdapter: MiniViewAdapterHook = (entry) => {
  const { t } = useMiniViewLabels();
  const sourceType =
    (entry.extraProps?.sourceType as string | undefined) ?? "garage_case";
  const isCash =
    sourceType === "cash_transaction" || sourceType === "bank_transaction";

  const caseGraph = useCaseTraceabilityQuery(entry.recordId, !isCash);
  const cashGraph = useTraceabilityGraphQuery(
    isCash ? entry.recordId : undefined,
    isCash,
  );
  const activeQuery = isCash ? cashGraph : caseGraph;
  const graph = activeQuery.data;

  const [direction, setDirection] = React.useState<TraceabilityLayoutDirection>(
    TraceabilityLayoutDirection.HORIZONTAL,
  );

  const openFullCanvas = React.useCallback(() => {
    if (entry.onOpenFull) {
      entry.onOpenFull("linkedDocs");
      return;
    }
    useV2GlobalDocumentDrawerStore.getState().openGlobalDocument({
      docType: "traceability_canvas",
      recordId: entry.recordId,
      extraProps: { sourceType },
    });
  }, [entry, sourceType]);

  const handleOpenNode = React.useCallback((node: TraceabilityNode) => {
    const openGlobal =
      useV2GlobalDocumentDrawerStore.getState().openGlobalDocument;
    if (node.docType === "GARAGE_CASE") {
      openGlobal({
        docType: "garage_case",
        recordId: node.id,
      });
      return;
    }
    if (node.docType === "INVOICE") {
      openGlobal({
        docType: "invoice",
        recordId: node.id,
      });
      return;
    }
    openErpDocument(node.docType, node.id);
  }, []);

  const nodeCount = graph?.nodes.length ?? 0;

  return {
    loading: activeQuery.isPending && !graph,
    error: activeQuery.error
      ? t("v2.garageCasesPage.drawer.graphFailed", "Không tải được sơ đồ.")
      : null,
    title: entry.title,
    subtitle:
      nodeCount > 0
        ? `${nodeCount} ${t("v2.traceability.toolbar.linkedCount", "chứng từ")}`
        : entry.subtitle,
    summaryFields: [],
    hideQuickPopover: true,
    openFullLabel: t("v2.miniView.openFullCanvas", "Mở Full Drawer Canvas"),
    onOpenFullDrawer: openFullCanvas,
    renderStats: () => {
      if (activeQuery.isPending && !graph) {
        return (
          <V2Text variant="caption" color="muted">
            {t("v2.miniView.loading", "Đang tải thông tin cơ bản...")}
          </V2Text>
        );
      }
      if (!graph || graph.nodes.length === 0) {
        return (
          <V2Text variant="caption" color="muted">
            {t("v2.traceability.state.empty", "Chưa có chứng từ liên kết")}
          </V2Text>
        );
      }
      return (
        <div
          data-testid="v2-mini-traceability-canvas"
          className="flex-1 min-h-[210px] w-full rounded-lg border border-border/70 bg-background overflow-hidden"
        >
          <V2TraceabilityCanvas
            graph={graph}
            direction={direction}
            variant={TraceabilityCanvasVariant.MINIMALIST}
            onToggleDirection={() =>
              setDirection((prev) =>
                prev === TraceabilityLayoutDirection.HORIZONTAL
                  ? TraceabilityLayoutDirection.VERTICAL
                  : TraceabilityLayoutDirection.HORIZONTAL,
              )
            }
            onOpenDocument={handleOpenNode}
          />
        </div>
      );
    },
  };
};
