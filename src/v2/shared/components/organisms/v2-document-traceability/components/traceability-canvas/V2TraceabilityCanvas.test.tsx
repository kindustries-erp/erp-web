import React from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  CANVAS_MAX_ZOOM,
  CANVAS_MIN_ZOOM,
  V2TraceabilityCanvas,
} from "./V2TraceabilityCanvas";
import "../../traceability.locale";
import {
  TraceabilityCanvasVariant,
  TraceabilityLayoutDirection,
  type TraceabilityGraphData,
  type TraceabilityNode,
} from "../../types/traceability.type";

const doc = (
  id: string,
  docType: TraceabilityNode["docType"],
  docNo: string,
  depth = 1,
): TraceabilityNode => ({
  id,
  docType,
  docNo,
  title: `Tiêu đề ${docNo}`,
  isCurrent: id === "root",
  depth: id === "root" ? 0 : depth,
  hasPermission: true,
  restricted: false,
  requiredResource: "",
});

const graph: TraceabilityGraphData = {
  rootId: "root",
  rootType: "INVOICE",
  nodes: [
    doc("root", "INVOICE", "HD-2148", 0),
    doc("bank", "BANK_TXN", "UNC-77", 1),
  ],
  edges: [
    {
      id: "e1",
      source: "root",
      target: "bank",
      relationType: "NET_OFF",
      isTransitive: false,
      label: "Thanh toán: 500",
    },
  ],
  summary: {
    totalAmount: 0,
    totalNetOffAmount: 0,
    matchRatio: 0,
    directCount: 1,
    transitiveCount: 0,
  },
};

const branchedGraph: TraceabilityGraphData = {
  rootId: "root",
  rootType: "GARAGE_CASE",
  nodes: [
    doc("root", "GARAGE_CASE", "GR-0047", 0),
    doc("inv", "INVOICE", "1968", 1),
    doc("manual", "BANK_TXN", "NOTE-01", 1),
    doc("gl", "JOURNAL_ENTRY", "GL-01", 2),
  ],
  edges: [
    {
      id: "e1",
      source: "root",
      target: "inv",
      relationType: "CASE_ATTACHED",
      isTransitive: false,
    },
    {
      id: "e2",
      source: "root",
      target: "manual",
      relationType: "NET_OFF",
      isTransitive: false,
    },
    {
      id: "e3",
      source: "inv",
      target: "gl",
      relationType: "JOURNAL_POSTED",
      isTransitive: true,
    },
  ],
  summary: {
    totalAmount: 0,
    totalNetOffAmount: 0,
    matchRatio: 0,
    directCount: 2,
    transitiveCount: 1,
  },
};

beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

describe("V2TraceabilityCanvas", () => {
  it("renders the document nodes, stage labels and floating legend", () => {
    render(
      <V2TraceabilityCanvas
        graph={graph}
        direction={TraceabilityLayoutDirection.HORIZONTAL}
      />,
    );
    expect(screen.getByText("HD-2148")).toBeInTheDocument();
    expect(screen.getByText("UNC-77")).toBeInTheDocument();
    expect(screen.getByText("HÓA ĐƠN VAT")).toBeInTheDocument();
    expect(screen.getByTestId("v2-trace-canvas-legend")).toBeInTheDocument();
  });

  it("shows the layout toggle only when a handler is given", () => {
    const { unmount } = render(
      <V2TraceabilityCanvas
        graph={graph}
        direction={TraceabilityLayoutDirection.HORIZONTAL}
      />,
    );
    expect(screen.queryByTestId("v2-trace-toggle-direction-btn")).toBeNull();
    unmount();

    render(
      <V2TraceabilityCanvas
        graph={graph}
        direction={TraceabilityLayoutDirection.HORIZONTAL}
        onToggleDirection={vi.fn()}
      />,
    );
    expect(
      screen.getByLabelText("Bố cục Ngang (bấm để đổi sang Dọc)"),
    ).toBeInTheDocument();
  });

  it("renders themed canvas controls with zoom bounds and direction toggle", () => {
    const onToggle = vi.fn();
    render(
      <V2TraceabilityCanvas
        graph={graph}
        direction={TraceabilityLayoutDirection.VERTICAL}
        onToggleDirection={onToggle}
      />,
    );
    expect(CANVAS_MIN_ZOOM).toBeLessThanOrEqual(0.15);
    expect(CANVAS_MAX_ZOOM).toBeGreaterThanOrEqual(1.5);
    expect(screen.getByTestId("v2-trace-canvas-controls")).toBeInTheDocument();
    expect(screen.getByTestId("v2-trace-zoom-in-btn")).toBeInTheDocument();
    expect(screen.getByTestId("v2-trace-zoom-out-btn")).toBeInTheDocument();
    expect(screen.getByTestId("v2-trace-fit-view-btn")).toBeInTheDocument();

    const toggleBtn = screen.getByTestId("v2-trace-toggle-direction-btn");
    expect(toggleBtn).toHaveAttribute(
      "aria-label",
      "Bố cục Dọc (bấm để đổi sang Ngang)",
    );
    expect(toggleBtn).not.toHaveAttribute("title");
    fireEvent.click(toggleBtn);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("expands and collapses node details via footer button", () => {
    render(
      <V2TraceabilityCanvas
        graph={graph}
        direction={TraceabilityLayoutDirection.HORIZONTAL}
      />,
    );
    expect(screen.queryByTestId("v2-trace-node-details")).toBeNull();

    const buttons = screen.getAllByTestId("v2-trace-node-expand-btn");
    fireEvent.click(buttons[0]);
    expect(screen.getByTestId("v2-trace-node-details")).toBeInTheDocument();

    fireEvent.click(screen.getAllByTestId("v2-trace-node-expand-btn")[0]);
    expect(screen.queryByTestId("v2-trace-node-details")).toBeNull();
  });

  it("collapses sub-branch by default and toggles root & sub-branch groups", () => {
    render(
      <V2TraceabilityCanvas
        graph={branchedGraph}
        direction={TraceabilityLayoutDirection.HORIZONTAL}
      />,
    );

    // Sub-branch of invoice (depth >= 1) starts collapsed -> GL-01 hidden, +1 linked badge shown
    expect(screen.getByText("GR-0047")).toBeInTheDocument();
    expect(screen.getByText("1968")).toBeInTheDocument();
    expect(screen.getByText("NOTE-01")).toBeInTheDocument();
    expect(screen.queryByText("GL-01")).toBeNull();

    // Expand invoice's sub-branch via footer summary pill
    fireEvent.click(screen.getByText("+1 liên kết"));
    expect(screen.getByText("GL-01")).toBeInTheDocument();
    expect(
      screen.getByTestId("v2-trace-branch-group-branch-group-inv"),
    ).toHaveAttribute("data-nest-level", "1");

    // Node keeps link toggle button even when its sub-branch is expanded, so clicking again collapses it
    fireEvent.click(screen.getByText("1 liên kết"));
    expect(screen.queryByText("GL-01")).toBeNull();

    // Re-expand and then collapse root's branch group via group header button
    fireEvent.click(screen.getByText("+1 liên kết"));
    expect(screen.getByText("GL-01")).toBeInTheDocument();
    fireEvent.click(
      screen.getByTestId("v2-trace-branch-group-toggle-branch-group-root"),
    );
    expect(screen.queryByText("1968")).toBeNull();
    expect(screen.getByText("+3 liên kết")).toBeInTheDocument();
  });

  it("expands node side-by-side detail wing without opening extra modal", () => {
    render(
      <V2TraceabilityCanvas
        graph={graph}
        direction={TraceabilityLayoutDirection.HORIZONTAL}
      />,
    );
    fireEvent.click(screen.getAllByTestId("v2-trace-node-expand-btn")[0]);
    expect(
      screen.getAllByTestId("v2-trace-node-details").length,
    ).toBeGreaterThan(0);
    expect(screen.queryByTestId("v2-trace-node-full-detail-btn")).toBeNull();
    expect(screen.queryByTestId("v2-trace-node-detail-modal")).toBeNull();
  });

  it("renders minimalist nodes, compact controls, and expands all connections in MINIMALIST variant", () => {
    render(
      <V2TraceabilityCanvas
        graph={branchedGraph}
        direction={TraceabilityLayoutDirection.HORIZONTAL}
        variant={TraceabilityCanvasVariant.MINIMALIST}
      />,
    );

    expect(screen.getAllByTestId("v2-trace-minimal-node").length).toBe(4);
    expect(screen.getByTestId("v2-trace-canvas-controls")).toBeInTheDocument();
    expect(screen.getByTestId("v2-trace-zoom-in-btn")).toBeInTheDocument();
    expect(screen.getByTestId("v2-trace-fit-view-btn")).toBeInTheDocument();
    expect(screen.queryByTestId("v2-trace-canvas-legend")).toBeNull();
    expect(screen.getByText("GL-01")).toBeInTheDocument();
  });
});
