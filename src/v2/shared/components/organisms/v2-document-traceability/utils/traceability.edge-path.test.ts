import { describe, expect, it } from "vitest";
import { Position } from "@xyflow/react";
import { computeEdgeGeometry } from "./traceability.edge-path";

describe("computeEdgeGeometry", () => {
  it("uses a straight horizontal path and centres the label when Y is aligned", () => {
    const g = computeEdgeGeometry({
      sourceX: 0,
      sourceY: 100,
      targetX: 200,
      targetY: 100,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    });
    expect(g.path.length).toBeGreaterThan(0);
    expect(g.labelY).toBe(100);
    expect(g.labelX).toBe(100);
  });

  it("takes the shortest direct path without detour even when target is far to the right", () => {
    const g = computeEdgeGeometry({
      sourceX: 0,
      sourceY: 100,
      targetX: 900,
      targetY: 100,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    });
    expect(g.labelY).toBe(100);
    expect(g.labelX).toBe(450);
    expect(g.path.startsWith("M0 100")).toBe(true);
  });

  it("takes the shortest direct vertical path without detour when X is aligned", () => {
    const g = computeEdgeGeometry({
      sourceX: 50,
      sourceY: 0,
      targetX: 50,
      targetY: 500,
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
    });
    expect(g.labelX).toBe(50);
    expect(g.labelY).toBe(250);
    expect(g.path.startsWith("M50 0")).toBe(true);
  });

  it("steps vertically at the first gap when connecting multi-column with different Y", () => {
    const g = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 270,
      targetX: 920,
      targetY: 540,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    });
    expect(g.labelX).toBe(360);
    expect(g.labelY).toBe((270 + 540) / 2);
    expect(g.path.includes("360")).toBe(true);
  });

  it("routes orthogonally around an intermediate node without crossing its bounding box", () => {
    // Node #1 right (300, 90) -> Node #3 left (920, 90) with Node #2 blocking (460..760, 0..180)
    const g = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 90,
      targetX: 920,
      targetY: 90,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      obstacles: [{ id: "mid", x: 460, y: 0, width: 300, height: 180 }],
    });

    // Label must be placed outside the obstacle's Y interval [0, 180]
    expect(g.labelY < 0 || g.labelY > 180).toBe(true);
    expect(g.path).toContain("Q");
  });

  it("staggers labels when multiple parallel edges connect the same two nodes", () => {
    const first = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 100,
      targetX: 460,
      targetY: 100,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      parallelIndex: 0,
      parallelTotal: 2,
    });
    const second = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 100,
      targetX: 460,
      targetY: 100,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      parallelIndex: 1,
      parallelTotal: 2,
    });

    expect(first.labelY).not.toBe(second.labelY);
    expect(Math.abs(second.labelY - first.labelY)).toBeGreaterThanOrEqual(30);
  });

  it("keeps label bounding box free of intermediate and endpoint card boxes", () => {
    const obstacles = [{ id: "mid", x: 460, y: 0, width: 300, height: 180 }];
    const endpointRects = [
      { id: "src", x: 0, y: 0, width: 300, height: 180 },
      { id: "dst", x: 980, y: 0, width: 300, height: 180 },
    ];
    const g = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 90,
      targetX: 980,
      targetY: 90,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      obstacles,
      endpointRects,
    });

    const overlapsAny = [...obstacles, ...endpointRects].some(
      (r) =>
        g.labelX + 74 > r.x &&
        g.labelX - 74 < r.x + r.width &&
        g.labelY > r.y &&
        g.labelY - 44 < r.y + r.height,
    );
    expect(overlapsAny).toBe(false);
  });

  it("shifts getSmoothStepPath label cleanly between obstacle and target card without overlapping target", () => {
    // Source sits above obstacles/target so getSmoothStepPath stays clear while midpoint sits over mid card
    const obstacles = [{ id: "mid", x: 480, y: 120, width: 300, height: 180 }];
    const endpointRects = [
      { id: "src", x: 0, y: 0, width: 300, height: 180 },
      { id: "dst", x: 980, y: 100, width: 300, height: 180 },
    ];
    const g = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 160,
      targetX: 980,
      targetY: 160,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      obstacles,
      endpointRects,
    });

    const overlapsAny = [...obstacles, ...endpointRects].some(
      (r) =>
        g.labelX + 74 > r.x &&
        g.labelX - 74 < r.x + r.width &&
        g.labelY > r.y &&
        g.labelY - 44 < r.y + r.height,
    );
    expect(overlapsAny).toBe(false);
  });

  it("aligns fan-out edges from the same source onto one shared vertical busX and canonical mid-gap lane", () => {
    const midTop = { id: "m1", x: 520, y: 36, width: 300, height: 210 };
    const midBot = { id: "m2", x: 520, y: 326, width: 300, height: 210 };
    const src = { id: "src", x: 0, y: 292, width: 300, height: 216 };
    const dstUpper = { id: "d1", x: 1040, y: 120, width: 300, height: 186 };
    const dstLower = { id: "d2", x: 1040, y: 267, width: 300, height: 186 };

    const g1 = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 400,
      targetX: 1040,
      targetY: 213,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      obstacles: [midTop, midBot],
      endpointRects: [src, dstUpper],
    });
    const g2 = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 400,
      targetX: 1040,
      targetY: 360,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      obstacles: [midTop, midBot],
      endpointRects: [src, dstLower],
    });

    // Both paths share trunk x=360 (sourceX + 60), middle lane y=286 ((246+326)/2), and arrival bus x=980 (1040-60)
    expect(g1.path).toContain("360");
    expect(g2.path).toContain("360");
    expect(g1.path).toContain("286");
    expect(g2.path).toContain("286");
    expect(g1.path).toContain("980");
    expect(g2.path).toContain("980");
  });
});
