import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2TraceNodeFooter } from "./V2TraceNodeFooter";
import { TraceabilityLayoutDirection } from "../../types/traceability.type";

const t = (key: string, options?: Record<string, unknown>) => {
  const count = options?.count ?? "";
  switch (key) {
    case "v2.traceability.node.branchSummary":
      return `+${count} liên kết`;
    case "v2.traceability.node.branchCount":
      return `${count} liên kết`;
    case "v2.traceability.node.expandBranch":
      return "Mở nhánh liên kết";
    case "v2.traceability.node.collapseBranch":
      return "Thu gọn nhánh liên kết";
    case "v2.traceability.node.expandDetail":
      return "Chi tiết";
    case "v2.traceability.node.collapseDetail":
      return "Thu gọn";
    default:
      return key;
  }
};

describe("V2TraceNodeFooter", () => {
  it("renders collapsed branch button alongside document status", () => {
    const onExpandGroup = vi.fn();
    render(
      <V2TraceNodeFooter
        nodeId="inv-1"
        status="CONFIRMED"
        isExpanded={false}
        branchGroupId="branch-group-inv-1"
        branchLinksCount={3}
        isBranchCollapsed
        onExpandGroup={onExpandGroup}
        t={t}
      />,
    );

    const branchBtn = screen.getByTestId("v2-trace-node-branch-btn");
    expect(branchBtn).toHaveAttribute("aria-expanded", "false");
    expect(branchBtn).toHaveTextContent("+3 liên kết");
    expect(screen.getByText("CONFIRMED")).toBeInTheDocument();

    fireEvent.click(branchBtn);
    expect(onExpandGroup).toHaveBeenCalledWith("branch-group-inv-1");
  });

  it("keeps branch toggle button visible in expanded state to allow collapsing from node", () => {
    const onExpandGroup = vi.fn();
    render(
      <V2TraceNodeFooter
        nodeId="inv-1"
        status="CONFIRMED"
        isExpanded={false}
        branchGroupId="branch-group-inv-1"
        branchLinksCount={3}
        isBranchCollapsed={false}
        onExpandGroup={onExpandGroup}
        t={t}
      />,
    );

    const branchBtn = screen.getByTestId("v2-trace-node-branch-btn");
    expect(branchBtn).toHaveAttribute("aria-expanded", "true");
    expect(branchBtn).toHaveTextContent("3 liên kết");

    fireEvent.click(branchBtn);
    expect(onExpandGroup).toHaveBeenCalledWith("branch-group-inv-1");
  });

  it("points expand chevron downward in VERTICAL mode and rightward in HORIZONTAL mode", () => {
    const { container, rerender } = render(
      <V2TraceNodeFooter
        nodeId="inv-1"
        status="CONFIRMED"
        isExpanded={false}
        direction={TraceabilityLayoutDirection.VERTICAL}
        t={t}
      />,
    );
    expect(
      container.querySelector(
        '[data-testid="v2-trace-node-expand-btn"] svg.lucide-chevron-down',
      ),
    ).not.toBeNull();

    rerender(
      <V2TraceNodeFooter
        nodeId="inv-1"
        status="CONFIRMED"
        isExpanded={false}
        direction={TraceabilityLayoutDirection.HORIZONTAL}
        t={t}
      />,
    );
    expect(
      container.querySelector(
        '[data-testid="v2-trace-node-expand-btn"] svg.lucide-chevron-right',
      ),
    ).not.toBeNull();
  });
});
