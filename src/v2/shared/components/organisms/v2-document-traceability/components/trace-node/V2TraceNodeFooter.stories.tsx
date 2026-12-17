import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { V2TraceNodeFooter } from "./V2TraceNodeFooter";
import "../../traceability.locale";

const meta: Meta<typeof V2TraceNodeFooter> = {
  title: "Components/Organisms/V2TraceNodeFooter",
  component: V2TraceNodeFooter,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[300px] overflow-hidden rounded-xl border border-border bg-surface">
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2TraceNodeFooter>;

export const Collapsed: Story = {
  args: {
    nodeId: "case-1",
    status: "Kết thúc",
    isExpanded: false,
    onToggleExpand: () => undefined,
    t: (k) => k,
  },
};

export const WithCollapsedBranch: Story = {
  args: {
    nodeId: "inv-1",
    status: "Đã phát hành",
    isExpanded: true,
    branchGroupId: "branch-group-inv-1",
    branchLinksCount: 2,
    isBranchCollapsed: true,
    onToggleExpand: () => undefined,
    onExpandGroup: () => undefined,
    t: (k) => k,
  },
};

export const WithExpandedBranch: Story = {
  args: {
    nodeId: "inv-1",
    status: "Đã phát hành",
    isExpanded: false,
    branchGroupId: "branch-group-inv-1",
    branchLinksCount: 2,
    isBranchCollapsed: false,
    onToggleExpand: () => undefined,
    onExpandGroup: () => undefined,
    t: (k) => k,
  },
};
