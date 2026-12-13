import type { Meta, StoryObj } from "@storybook/react";

import { NetoffPanel } from "./NetoffPanel";

const source = {
  id: "v1",
  code: "BNK-1",
  direction: "IN" as const,
  amount: 5000000,
  used: 0,
  remaining: 5000000,
  blockedReason: null,
  journalPosted: false,
};

const meta: Meta<typeof NetoffPanel> = {
  title: "V2/Core/Netoff/NetoffPanel",
  component: NetoffPanel,
  args: {
    source,
    items: [],
    candidates: [
      {
        targetId: "i1",
        code: "C26T-12",
        issueDate: "2026-11-01",
        partnerName: "Công ty A",
        remaining: 1500000,
        reasons: ["PARTNER"],
      },
    ],
    search: "",
    canUpdate: true,
    onSearchChange: () => {},
    onAllocate: async () => true,
    onReverse: () => {},
    onChangeAmount: async () => true,
  },
};
export default meta;

type Story = StoryObj<typeof NetoffPanel>;

export const Open: Story = {};
export const ReadOnly: Story = { args: { canUpdate: false } };
export const Blocked: Story = {
  args: { source: { ...source, blockedReason: "Dòng tiền đã hủy" } },
};
