import React from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2TraceabilityCanvas } from "./V2TraceabilityCanvas";
import "../../traceability.locale";
import type {
  TraceabilityGraphData,
  TraceabilityNode,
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
    render(<V2TraceabilityCanvas graph={graph} direction="horizontal" />);
    expect(screen.getByText("HD-2148")).toBeInTheDocument();
    expect(screen.getByText("UNC-77")).toBeInTheDocument();
    expect(screen.getByText("HÓA ĐƠN VAT")).toBeInTheDocument();
    expect(screen.getByTestId("v2-trace-canvas-legend")).toBeInTheDocument();
  });

  it("shows the layout toggle only when a handler is given", () => {
    const { unmount } = render(
      <V2TraceabilityCanvas graph={graph} direction="horizontal" />,
    );
    expect(screen.queryByLabelText("Đổi sang bố cục Dọc")).toBeNull();
    unmount();

    render(
      <V2TraceabilityCanvas
        graph={graph}
        direction="horizontal"
        onToggleDirection={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("Đổi sang bố cục Dọc")).toBeInTheDocument();
  });

  it("expands and collapses node details via footer button", () => {
    render(<V2TraceabilityCanvas graph={graph} direction="horizontal" />);
    expect(screen.queryByTestId("v2-trace-node-details")).toBeNull();

    const buttons = screen.getAllByTestId("v2-trace-node-expand-btn");
    fireEvent.click(buttons[0]);
    expect(screen.getByTestId("v2-trace-node-details")).toBeInTheDocument();

    fireEvent.click(screen.getAllByTestId("v2-trace-node-expand-btn")[0]);
    expect(screen.queryByTestId("v2-trace-node-details")).toBeNull();
  });

  it("collapses sub-branch by default and toggles root & sub-branch groups", () => {
    render(
      <V2TraceabilityCanvas graph={branchedGraph} direction="horizontal" />,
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
    render(<V2TraceabilityCanvas graph={graph} direction="horizontal" />);
    fireEvent.click(screen.getAllByTestId("v2-trace-node-expand-btn")[0]);
    expect(
      screen.getAllByTestId("v2-trace-node-details").length,
    ).toBeGreaterThan(0);
    expect(screen.queryByTestId("v2-trace-node-full-detail-btn")).toBeNull();
    expect(screen.queryByTestId("v2-trace-node-detail-modal")).toBeNull();
  });
});
