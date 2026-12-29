import { describe, expect, it } from "vitest";

import { canvasBounds } from "./canvasBounds";
import { canvasHeaderRects, LANE_HEADER_TOP } from "./canvasHeaderRects";
import type { WorkflowCanvasDefinition } from "./workflowTypes";

const text = { key: "k", fallback: "f" };
const canvas = (passThrough: boolean): WorkflowCanvasDefinition => ({
  id: "erp-company-flow",
  title: text,
  description: text,
  lanes: [
    {
      id: "frame",
      title: text,
      tone: "slate",
      headerSide: "top",
      headerPassThrough: passThrough,
      x: 0,
      y: 100,
      width: 600,
      height: 300,
    },
    {
      id: "row",
      title: text,
      tone: "rose",
      headerSide: "left",
      headerWidth: 100,
      x: 16,
      y: 160,
      width: 560,
      height: 120,
    },
  ],
  columns: [],
  nodes: [],
  edges: [],
});

describe("khung bao nhiều hàng con", () => {
  it("thanh tiêu đề phía trên mặc định là vật cản của mũi tên", () => {
    expect(canvasHeaderRects(canvas(false))).toContainEqual({
      x: 0,
      y: 100,
      width: 600,
      height: LANE_HEADER_TOP,
    });
  });

  it("headerPassThrough: mũi tên đi xuyên qua khung, tiêu đề hàng con vẫn chặn", () => {
    expect(canvasHeaderRects(canvas(true))).toEqual([
      { x: 16, y: 160, width: 100, height: 120 },
    ]);
  });
});

describe("canvasBounds flush", () => {
  it("bỏ lề hai bên, giữ lề trên dưới", () => {
    const padded = canvasBounds(canvas(true));
    const flush = canvasBounds(canvas(true), { flush: true });
    expect(padded.x).toBeLessThan(0);
    expect(flush.x).toBe(0);
    expect(flush.width).toBe(600);
    expect(flush.y).toBe(padded.y);
    expect(flush.height).toBe(padded.height);
  });
});
