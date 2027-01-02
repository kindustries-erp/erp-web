import {
  ProcessGuideNodeKind,
  type ProcessGuideBox,
  type ProcessGuideDiagram,
  type ProcessGuideEdge,
  type ProcessGuideEdgeLayout,
  type ProcessGuideLayout,
  type ProcessGuideNodeLayout,
  type ProcessGuidePoint,
  type ProcessGuideSide,
} from "./processGuide.type";

const LANE_LABEL_WIDTH = 124;
const COL_WIDTH = 220;
const HEAD_HEIGHT = 48;
const LANE_HEIGHT = 164;
const NODE_SIZE = { width: 168, height: 92 };
const DECISION_SIZE = { width: 168, height: 108 };
/** Khoảng cách từ mép làn tới đường đi vòng. */
const VIA_INSET = 16;

const isHorizontal = (side: ProcessGuideSide) =>
  side === "left" || side === "right";

const anchor = (
  box: ProcessGuideBox,
  side: ProcessGuideSide,
): ProcessGuidePoint => {
  const midX = box.x + box.width / 2;
  const midY = box.y + box.height / 2;
  if (side === "left") return [box.x, midY];
  if (side === "right") return [box.x + box.width, midY];
  return [midX, side === "top" ? box.y : box.y + box.height];
};

function route(
  edge: ProcessGuideEdge,
  from: ProcessGuideBox,
  to: ProcessGuideBox,
  viaY: number | null,
): ProcessGuidePoint[] {
  const fromSide = edge.fromSide ?? "right";
  const toSide = edge.toSide ?? "left";
  const start = anchor(from, fromSide);
  const end = anchor(to, toSide);
  const [x1, y1] = start;
  const [x2, y2] = end;
  if (viaY !== null) return [start, [x1, viaY], [x2, viaY], end];
  if (isHorizontal(fromSide) && isHorizontal(toSide)) {
    const midX = (x1 + x2) / 2;
    return y1 === y2 ? [start, end] : [start, [midX, y1], [midX, y2], end];
  }
  if (!isHorizontal(fromSide) && !isHorizontal(toSide)) {
    const midY = (y1 + y2) / 2;
    return x1 === x2 ? [start, end] : [start, [x1, midY], [x2, midY], end];
  }
  return [start, isHorizontal(fromSide) ? [x2, y1] : [x1, y2], end];
}

/** Điểm giữa của đoạn dài nhất: chỗ rộng nhất để đặt nhãn. */
function longestMiddle(points: ProcessGuidePoint[]): ProcessGuidePoint {
  let best = { at: points[0], length: -1 };
  points.slice(1).forEach(([bx, by], i) => {
    const [ax, ay] = points[i];
    const length = Math.abs(bx - ax) + Math.abs(by - ay);
    if (length > best.length)
      best = { at: [(ax + bx) / 2, (ay + by) / 2], length };
  });
  return best.at;
}

/** Tính tọa độ của làn, cột, ô và mũi tên. Mũi tên trỏ tới ô không có thật thì bỏ qua. */
export function layoutProcessGuide(
  diagram: ProcessGuideDiagram,
): ProcessGuideLayout {
  const width = LANE_LABEL_WIDTH + diagram.phases.length * COL_WIDTH;
  const lanes = diagram.lanes.map((lane, i) => ({
    lane,
    x: 0,
    y: HEAD_HEIGHT + i * LANE_HEIGHT,
    width,
    height: LANE_HEIGHT,
  }));
  const laneTop = (id: string) =>
    lanes.find((l) => l.lane.id === id)?.y ?? HEAD_HEIGHT;

  let count = 0;
  const nodes = diagram.nodes.map((node): ProcessGuideNodeLayout => {
    const decision = node.kind === ProcessGuideNodeKind.DECISION;
    const size = decision ? DECISION_SIZE : NODE_SIZE;
    return {
      node,
      no: decision ? undefined : ++count,
      x: LANE_LABEL_WIDTH + node.col * COL_WIDTH + (COL_WIDTH - size.width) / 2,
      y: laneTop(node.lane) + (LANE_HEIGHT - size.height) / 2,
      ...size,
    };
  });
  const byId = new Map(nodes.map((n) => [n.node.id, n]));

  const edges = diagram.edges.flatMap((edge): ProcessGuideEdgeLayout[] => {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (!from || !to) return [];
    const viaY = edge.via
      ? laneTop(edge.via.lane) +
        (edge.via.side === "top" ? VIA_INSET : LANE_HEIGHT - VIA_INSET)
      : null;
    const points = route(edge, from, to, viaY);
    return [{ edge, points, labelAt: longestMiddle(points) }];
  });

  return {
    width,
    height: HEAD_HEIGHT + diagram.lanes.length * LANE_HEIGHT,
    lanes,
    phases: diagram.phases.map((id, i) => ({
      id,
      x: LANE_LABEL_WIDTH + i * COL_WIDTH,
      y: 0,
      width: COL_WIDTH,
      height: HEAD_HEIGHT,
    })),
    nodes,
    edges,
  };
}
