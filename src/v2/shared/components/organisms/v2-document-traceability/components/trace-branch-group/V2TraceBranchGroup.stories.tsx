import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { V2TraceBranchGroup } from "./V2TraceBranchGroup";
import "../../traceability.locale";

const meta: Meta<typeof V2TraceBranchGroup> = {
  title: "Components/Organisms/V2TraceBranchGroup",
  component: V2TraceBranchGroup,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <ReactFlowProvider>
        <div className="h-[240px] w-[520px] p-4">
          <Story />
        </div>
      </ReactFlowProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2TraceBranchGroup>;

export const Expanded: Story = {
  args: {
    id: "branch-group-1",
    type: "branchGroupNode",
    data: {
      groupId: "branch-group-1",
      anchorId: "root",
      anchorDocNo: "GR-PDV2610-0047",
      anchorTitle: "Phiếu dịch vụ",
      childCount: 3,
      collapsed: false,
      onToggleCollapse: () => undefined,
    },
  } as never,
};
