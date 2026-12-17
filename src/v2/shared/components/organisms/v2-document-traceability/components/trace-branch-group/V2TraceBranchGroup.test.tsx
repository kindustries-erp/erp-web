import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ReactFlowProvider, type NodeProps } from "@xyflow/react";
import { V2TraceBranchGroup } from "./V2TraceBranchGroup";
import "../../traceability.locale";
import type { TraceBranchGroupFlowNode } from "../../types/traceability.flow.type";

describe("V2TraceBranchGroup", () => {
  it("renders branch header with document number, count and collapse trigger", () => {
    const onToggleCollapse = vi.fn();
    const props = {
      id: "branch-group-root",
      type: "branchGroupNode",
      data: {
        groupId: "branch-group-root",
        anchorId: "root",
        anchorDocNo: "GR-PDV2610-0047",
        anchorTitle: "Phiếu dịch vụ",
        childCount: 2,
        collapsed: false,
        onToggleCollapse,
      },
    } as unknown as NodeProps<TraceBranchGroupFlowNode>;

    render(
      <ReactFlowProvider>
        <div className="h-[240px] w-[600px]">
          <V2TraceBranchGroup {...props} />
        </div>
      </ReactFlowProvider>,
    );

    expect(screen.getByText("Nhánh GR-PDV2610-0047")).toBeInTheDocument();
    expect(screen.getByText("2 chứng từ")).toBeInTheDocument();

    fireEvent.click(
      screen.getByTestId("v2-trace-branch-group-toggle-branch-group-root"),
    );
    expect(onToggleCollapse).toHaveBeenCalledWith("branch-group-root");
  });

  it("renders distinct nested styles and level badges for level 1 and level 2+ sub-groups", () => {
    const level1Props = {
      id: "branch-group-inv",
      type: "branchGroupNode",
      data: {
        groupId: "branch-group-inv",
        anchorId: "inv",
        anchorDocNo: "1915",
        anchorTitle: "Hóa đơn VAT",
        anchorDocType: "INVOICE" as const,
        nestLevel: 1,
        childCount: 2,
        collapsed: false,
        onToggleCollapse: vi.fn(),
      },
    } as unknown as NodeProps<TraceBranchGroupFlowNode>;

    const { rerender } = render(
      <ReactFlowProvider>
        <V2TraceBranchGroup {...level1Props} />
      </ReactFlowProvider>,
    );

    const groupEl = screen.getByTestId(
      "v2-trace-branch-group-branch-group-inv",
    );
    expect(groupEl).toHaveAttribute("data-nest-level", "1");
    expect(groupEl.className).toContain("border-solid");
    expect(groupEl.className).toContain("border-purple-500/40");
    expect(screen.getByText("Nhánh con")).toBeInTheDocument();

    const level2Props = {
      ...level1Props,
      data: {
        ...level1Props.data,
        nestLevel: 2,
        anchorDocType: "PURCHASE_ORDER" as const,
      },
    } as unknown as NodeProps<TraceBranchGroupFlowNode>;

    rerender(
      <ReactFlowProvider>
        <V2TraceBranchGroup {...level2Props} />
      </ReactFlowProvider>,
    );

    expect(groupEl).toHaveAttribute("data-nest-level", "2");
    expect(groupEl.className).toContain("border-dotted");
    expect(groupEl.className).toContain("border-emerald-500/40");
    expect(screen.getByText("Cấp 2")).toBeInTheDocument();
  });
});
