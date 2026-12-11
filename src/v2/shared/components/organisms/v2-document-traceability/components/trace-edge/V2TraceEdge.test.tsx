import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Position, type EdgeProps } from "@xyflow/react";
import { V2TraceEdge } from "./V2TraceEdge";
import "../../traceability.locale";
import type { TraceFlowEdge } from "../../types/traceability.flow.type";

vi.mock("@xyflow/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@xyflow/react")>();
  return {
    ...actual,
    BaseEdge: () => null,
    EdgeLabelRenderer: ({ children }: { children: React.ReactNode }) => (
      <>{children}</>
    ),
  };
});

const renderEdge = (
  label?: string,
  extra: Partial<EdgeProps<TraceFlowEdge>> = {},
) => {
  const props = {
    id: "e1",
    sourceX: 0,
    sourceY: 100,
    targetX: 200,
    targetY: 100,
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    label,
    animated: false,
    style: {},
    ...extra,
  } as unknown as EdgeProps<TraceFlowEdge>;
  return render(<V2TraceEdge {...props} />);
};

describe("V2TraceEdge", () => {
  it("renders the title and value of an amount label", () => {
    renderEdge("Thu trực tiếp: 2.160.000 đ");
    expect(screen.getByText("Thu trực tiếp")).toBeInTheDocument();
    expect(screen.getByText("2.160.000 đ")).toBeInTheDocument();
  });

  it("renders a plain label as text", () => {
    renderEdge("Liên kết");
    expect(screen.getByText("Liên kết")).toBeInTheDocument();
  });

  it("positions label above the edge line with an offset", () => {
    renderEdge("Liên kết");
    const container = screen.getByTestId("v2-trace-edge-label");
    expect(container.style.transform).toContain("translate(-50%, -100%)");
  });

  it("moves label off the obstacle corridor when an intermediate node blocks the straight path", () => {
    renderEdge("Thanh toán", {
      sourceX: 300,
      sourceY: 90,
      targetX: 920,
      targetY: 90,
      data: {
        obstacles: [{ id: "mid", x: 460, y: 0, width: 300, height: 180 }],
      },
    });
    const container = screen.getByTestId("v2-trace-edge-label");
    expect(container.style.transform).not.toContain("90px,0");
  });

  it("renders no label when the edge has none", () => {
    renderEdge(undefined);
    expect(screen.queryByText("Liên kết")).toBeNull();
  });

  it("shifts label when avoidLabelRects overlaps the default midpoint", () => {
    renderEdge("Chi trực tiếp: 500.000 đ", {
      sourceX: 300,
      sourceY: 100,
      targetX: 900,
      targetY: 100,
      data: {
        avoidLabelRects: [
          { id: "lbl-other", x: 526, y: 78, width: 148, height: 44 },
        ],
      },
    });
    const container = screen.getByTestId("v2-trace-edge-label");
    expect(container.style.transform).not.toContain("translate(600px, 100px)");
  });
});
