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
});
