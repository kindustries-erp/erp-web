import type { Edge, Node } from "@xyflow/react";
import type {
  TraceabilityLayoutDirection,
  TraceabilityNode,
  TraceabilityNodeType,
  TraceabilityStageConfig,
  TraceabilityStageKey,
} from "./traceability.type";

/** Hành động của canvas do cha truyền vào; canvas không tự mở màn hình khác */
export interface TraceabilityCanvasActions {
  /** `stageKey` vắng mặt khi ghép nối từ thanh công cụ (không thuộc giai đoạn nào) */
  onAddLink?: (
    stageKey?: TraceabilityStageKey,
    docType?: TraceabilityNodeType,
  ) => void;
  onUnlinkNode?: (node: TraceabilityNode) => void;
  onOpenDocument?: (node: TraceabilityNode) => void;
  onEditManualSettlement?: (node: TraceabilityNode) => void;
}

export type HandleSide = "top" | "right" | "bottom" | "left";

/** Vai trò cổng nối của node dựa trên bậc đồ thị: đầu (chỉ source), cuối (chỉ target), giữa (cả 2) */
export type NodeHandleRole = "start" | "end" | "middle";

/** Hình chữ nhật bao quanh node trên canvas để né vật cản khi định tuyến cạnh */
export interface NodeRect {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TraceNodeData extends Record<string, unknown> {
  node: TraceabilityNode;
  allowEdit: boolean;
  actions: TraceabilityCanvasActions;
  isExpanded?: boolean;
  handleRole?: NodeHandleRole;
  direction?: TraceabilityLayoutDirection;
  collapsedChildrenCount?: number;
  collapsedGroupId?: string;
  /** Thông tin nhóm nhánh của node (luôn có cả khi đang mở hoặc thu gọn) */
  branchGroupId?: string;
  branchLinksCount?: number;
  isBranchCollapsed?: boolean;
  minimalist?: boolean;
  onToggleExpand?: (nodeId: string) => void;
  onExpandGroup?: (groupId: string) => void;
}

export interface TraceStageGroupData extends Record<string, unknown> {
  stage: TraceabilityStageConfig;
  count: number;
  allowEdit: boolean;
  allowedDocTypes?: TraceabilityNodeType[];
  actions: TraceabilityCanvasActions;
}

export interface TraceBranchGroupData extends Record<string, unknown> {
  groupId: string;
  anchorId: string;
  anchorDocNo: string;
  anchorTitle: string;
  anchorDocType?: TraceabilityNodeType;
  nestLevel?: number;
  childCount: number;
  collapsed: boolean;
  onToggleCollapse: (groupId: string) => void;
}

export interface TraceEdgeFlowData extends Record<string, unknown> {
  obstacles?: NodeRect[];
  endpointRects?: NodeRect[];
  parallelIndex?: number;
  parallelTotal?: number;
  edgeTypeKey?: string;
  laneOffset?: number;
  avoidLabelRects?: NodeRect[];
  minimalist?: boolean;
}

export type TraceDocFlowNode = Node<TraceNodeData, "traceabilityNode">;
export type TraceStageFlowNode = Node<TraceStageGroupData, "stageGroupNode">;
export type TraceBranchGroupFlowNode = Node<
  TraceBranchGroupData,
  "branchGroupNode"
>;
export type TraceFlowNode =
  | TraceDocFlowNode
  | TraceStageFlowNode
  | TraceBranchGroupFlowNode;
export type TraceFlowEdge = Edge<TraceEdgeFlowData, "labeledSmoothStep">;

/** Hàm dịch của V2 (`useV2Translation().t`), truyền xuống các hàm dựng cột và nhãn */
export type TranslateFn = (
  key: string,
  options?: Record<string, unknown>,
) => string;
