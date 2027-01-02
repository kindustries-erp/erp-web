/** Cạnh của ô mà mũi tên nối vào. */
export type ProcessGuideSide = "left" | "right" | "top" | "bottom";

export enum ProcessGuideNodeKind {
  /** Bước do người làm. */
  ACTION = "action",
  /** Bước phần mềm tự làm. */
  AUTO = "auto",
  /** Điểm rẽ nhánh. */
  DECISION = "decision",
}

export interface ProcessGuideLane {
  id: string;
  /** Làn của phần mềm, tô nền khác làn người làm. */
  auto?: boolean;
}

export interface ProcessGuideNode {
  id: string;
  kind: ProcessGuideNodeKind;
  /** Cột (giai đoạn), đếm từ 0. */
  col: number;
  lane: string;
}

export interface ProcessGuideEdge {
  from: string;
  to: string;
  /** Mặc định `right`. */
  fromSide?: ProcessGuideSide;
  /** Mặc định `left`. */
  toSide?: ProcessGuideSide;
  /** Khóa nhãn trong phần lời; nhánh ra của điểm rẽ bắt buộc có. */
  label?: string;
  /** Đi vòng theo mép trên hoặc dưới của một làn, dùng khi đường thẳng xuyên qua ô khác. */
  via?: { lane: string; side: "top" | "bottom" };
}

/** Cấu trúc một lưu đồ, không chứa lời: lời để riêng theo ngôn ngữ. */
export interface ProcessGuideDiagram {
  lanes: readonly ProcessGuideLane[];
  /** Id các giai đoạn, theo thứ tự cột. */
  phases: readonly string[];
  nodes: readonly ProcessGuideNode[];
  edges: readonly ProcessGuideEdge[];
}

export type ProcessGuidePoint = readonly [x: number, y: number];

export interface ProcessGuideBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ProcessGuideNodeLayout extends ProcessGuideBox {
  node: ProcessGuideNode;
  /** Số thứ tự của bước; điểm rẽ không đánh số. */
  no?: number;
}

export interface ProcessGuideEdgeLayout {
  edge: ProcessGuideEdge;
  points: ProcessGuidePoint[];
  labelAt: ProcessGuidePoint;
}

export interface ProcessGuideLayout {
  width: number;
  height: number;
  lanes: (ProcessGuideBox & { lane: ProcessGuideLane })[];
  phases: (ProcessGuideBox & { id: string })[];
  nodes: ProcessGuideNodeLayout[];
  edges: ProcessGuideEdgeLayout[];
}
