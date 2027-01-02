import {
  ProcessGuideNodeKind,
  type ProcessGuideBox,
  type ProcessGuideDiagram,
  type ProcessGuidePoint,
} from "./processGuide.type";
import { layoutProcessGuide } from "./processGuideLayout";

const MAX_COLS = 8;

const crosses = (points: ProcessGuidePoint[], box: ProcessGuideBox) =>
  points.slice(1).some(([bx, by], i) => {
    const [ax, ay] = points[i];
    return (
      Math.max(ax, bx) > box.x &&
      Math.min(ax, bx) < box.x + box.width &&
      Math.max(ay, by) > box.y &&
      Math.min(ay, by) < box.y + box.height
    );
  });

/** Lỗi trong cấu trúc lưu đồ; dùng trong spec để chặn dữ liệu sai trước khi lên trang. */
export function checkProcessGuide(diagram: ProcessGuideDiagram): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const cells = new Map<string, string>();
  const laneIds = new Set(diagram.lanes.map((lane) => lane.id));

  if (diagram.phases.length > MAX_COLS)
    issues.push(`Quá ${MAX_COLS} cột, nên tách thành hai lưu đồ`);

  for (const node of diagram.nodes) {
    if (ids.has(node.id)) issues.push(`Trùng id ô: ${node.id}`);
    ids.add(node.id);
    if (!laneIds.has(node.lane))
      issues.push(`Ô ${node.id} ở làn không có: ${node.lane}`);
    if (node.col < 0 || node.col >= diagram.phases.length)
      issues.push(`Ô ${node.id} nằm ngoài số cột`);
    const cell = `${node.lane}:${node.col}`;
    const other = cells.get(cell);
    if (other) issues.push(`Hai ô cùng vị trí: ${other}, ${node.id}`);
    cells.set(cell, node.id);

    if (!diagram.edges.some((e) => e.from === node.id || e.to === node.id))
      issues.push(`Ô ${node.id} chưa có mũi tên`);
    if (node.kind !== ProcessGuideNodeKind.DECISION) continue;
    const outs = diagram.edges.filter((e) => e.from === node.id);
    if (outs.length < 2)
      issues.push(`Điểm rẽ ${node.id} cần ít nhất hai nhánh`);
    if (outs.some((e) => !e.label))
      issues.push(`Điểm rẽ ${node.id} có nhánh thiếu nhãn`);
  }

  for (const edge of diagram.edges) {
    if (!ids.has(edge.from) || !ids.has(edge.to))
      issues.push(`Mũi tên trỏ tới ô không có: ${edge.from} → ${edge.to}`);
    if (edge.via && !laneIds.has(edge.via.lane))
      issues.push(`Mũi tên đi vòng ở làn không có: ${edge.via.lane}`);
  }

  const layout = layoutProcessGuide(diagram);
  for (const { edge, points } of layout.edges)
    for (const box of layout.nodes)
      if (
        box.node.id !== edge.from &&
        box.node.id !== edge.to &&
        crosses(points, box)
      )
        issues.push(
          `Mũi tên ${edge.from} → ${edge.to} xuyên qua ô ${box.node.id}`,
        );
  return issues;
}
