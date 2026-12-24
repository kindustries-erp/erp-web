import { describe, expect, it } from "vitest";

import { frozenHeaderLayout } from "./frozenHeaders";
import type { WorkflowCanvasDefinition } from "./workflowTypes";

const text = (fallback: string) => ({ key: fallback, fallback });
const canvas = {
  id: "c",
  title: text("c"),
  description: text("c"),
  corner: { x: 0, y: 0, width: 80, height: 48, title: text("góc") },
  columns: [
    { id: "a", title: text("A"), x: 80, y: 0, width: 260, height: 900 },
    { id: "b", title: text("B"), x: 340, y: 0, width: 260, height: 900 },
    {
      id: "read",
      title: text("R"),
      x: 600,
      y: 0,
      width: 260,
      height: 900,
      layer: "read",
    },
  ],
  lanes: [
    {
      id: "row",
      title: text("Hàng"),
      tone: "slate",
      x: 0,
      y: 60,
      width: 1200,
      height: 200,
      headerSide: "left",
      headerWidth: 80,
    },
    {
      id: "frame",
      title: text("Khung"),
      tone: "slate",
      x: 0,
      y: 300,
      width: 1200,
      height: 500,
      headerSide: "top",
    },
  ],
  nodes: [],
  edges: [],
} as unknown as WorkflowCanvasDefinition;

describe("frozenHeaderLayout", () => {
  it("chưa cuộn: tiêu đề gốc còn trong khung nên không vẽ đè gì", () => {
    const layout = frozenHeaderLayout(canvas, [0, 0, 1]);
    expect(layout.columns).toEqual([]);
    expect(layout.lanes).toEqual([]);
    expect(layout.corner).toBeNull();
  });

  it("cuộn xuống: tên cột dính mép trên, giữ đúng vị trí ngang theo mức phóng", () => {
    const layout = frozenHeaderLayout(canvas, [10, -300, 0.5]);
    expect(layout.columns.map((c) => [c.id, c.left, c.top])).toEqual([
      ["a", 50, 0],
      ["b", 180, 0],
    ]);
    expect(layout.lanes).toEqual([]);
    expect(layout.corner).toMatchObject({ left: 10, top: 0 });
  });

  it("cuộn ngang: tên hàng dính mép trái, chỉ hàng có tiêu đề bên trái", () => {
    const layout = frozenHeaderLayout(canvas, [-400, 0, 1]);
    expect(layout.columns).toEqual([]);
    expect(layout.lanes).toEqual([
      { id: "row", left: 0, top: 60, width: 80, height: 200 },
    ]);
    expect(layout.corner).toMatchObject({ left: 0, top: 0 });
  });

  it("cột của lớp chỉ đọc chỉ cố định khi đang bật lớp đọc", () => {
    expect(
      frozenHeaderLayout(canvas, [0, -10, 1], true).columns.map((c) => c.id),
    ).toEqual(["a", "b", "read"]);
  });
});
