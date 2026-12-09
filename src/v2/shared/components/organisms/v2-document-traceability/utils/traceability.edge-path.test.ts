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

  it("routes edges of the same type onto the exact same canonical gap lane even when one endpoint is a stacked card", () => {
    const cardTop = { id: "dt", x: 920, y: 0, width: 300, height: 180 };
    const cardMid = { id: "656", x: 460, y: 260, width: 300, height: 180 };
    const cardBot = { id: "1132", x: 920, y: 260, width: 300, height: 180 };
    const root = { id: "root", x: 0, y: 200, width: 300, height: 180 };
    const far = { id: "far", x: 1380, y: 130, width: 300, height: 180 };

    // Root -> far (cardTop & cardBot stacked at x=920, gapMidY = (180 + 260) / 2 = 220)
    const fromRoot = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 290,
      targetX: 1380,
      targetY: 220,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      obstacles: [cardTop, cardMid, cardBot],
      endpointRects: [root, far],
      laneOffset: 0,
    });
    // 656 -> far (cardBot in obstacles, cardTop in obstacles, 656 in endpointRects)
    const fromMid = computeEdgeGeometry({
      sourceX: 760,
      sourceY: 350,
      targetX: 1380,
      targetY: 220,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      obstacles: [cardTop, cardBot],
      endpointRects: [cardMid, far],
      laneOffset: 0,
    });

    // Both see canonical gapMidY = 220 between cardTop (y=0..180) and cardBot (y=260..440)
    expect(fromRoot.path).toContain("220");
    expect(fromMid.path).toContain("220");
  });

  it("separates bus/gap lanes when laneOffset is non-zero for different edge types", () => {
    const cardTop = { id: "dt", x: 920, y: 0, width: 300, height: 180 };
    const cardBot = { id: "1132", x: 920, y: 260, width: 300, height: 180 };
    const root = { id: "root", x: 0, y: 200, width: 300, height: 180 };

    const gA = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 290,
      targetX: 920,
      targetY: 350,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      obstacles: [cardTop],
      endpointRects: [root, cardBot],
      laneOffset: -7,
    });
    const gB = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 290,
      targetX: 920,
      targetY: 350,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      obstacles: [cardTop],
      endpointRects: [root, cardBot],
      laneOffset: 7,
    });

    expect(gA.path).not.toBe(gB.path);
    expect(gA.path).toContain("353");
    expect(gB.path).toContain("367");
  });

  it("shifts edge label away from already-placed avoidLabelRects", () => {
    const first = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 100,
      targetX: 900,
      targetY: 100,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    });
    const second = computeEdgeGeometry({
      sourceX: 300,
      sourceY: 100,
      targetX: 900,
      targetY: 100,
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      avoidLabelRects: [
        {
          id: "lbl-1",
          x: first.labelX - 74,
          y: first.labelY - 22,
          width: 148,
          height: 44,
        },
      ],
    });

    const overlaps =
      Math.abs(second.labelX - first.labelX) < 148 &&
      Math.abs(second.labelY - first.labelY) < 44;
    expect(overlaps).toBe(false);
  });

  it("routes vertical fan-out edges around an intermediate obstacle via busY and canonical mid-gap X", () => {
    const midLeft = { id: "m1", x: 20, y: 400, width: 300, height: 180 };
    const midRight = { id: "m2", x: 400, y: 400, width: 300, height: 180 };
    const src = { id: "src", x: 10, y: 36, width: 300, height: 216 };
    const dst = { id: "dst", x: 400, y: 740, width: 300, height: 186 };

    const g = computeEdgeGeometry({
      sourceX: 160,
      sourceY: 252,
      targetX: 550,
      targetY: 740,
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
      obstacles: [midLeft, midRight],
      endpointRects: [src, dst],
    });

    // Should use busY = 252 + 40 = 292, mid-gap X = (320 + 400) / 2 = 360, and targetBusY = 740 - 40 = 700
    expect(g.path).toContain("292");
    expect(g.path).toContain("360");
    expect(g.path).toContain("700");
    expect(g.labelY < 400 || g.labelY > 580).toBe(true);
  });
});
