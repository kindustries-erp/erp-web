import type { Meta, StoryObj } from "@storybook/react";

import { NetoffSourceSummary } from "./NetoffSourceSummary";

const source = {
  id: "v1",
  code: "BNK-1",
  direction: "IN" as const,
  amount: 5000000,
  used: 2000000,
  remaining: 3000000,
  blockedReason: null,
  journalPosted: false,
};

const meta: Meta<typeof NetoffSourceSummary> = {
  title: "V2/Core/Netoff/NetoffSourceSummary",
  component: NetoffSourceSummary,
  args: { source },
};
export default meta;

type Story = StoryObj<typeof NetoffSourceSummary>;

export const Open: Story = {};
export const PostedAndBlocked: Story = {
  args: {
    source: {
      ...source,
      journalPosted: true,
      blockedReason: "Giao dịch vay vốn",
    },
  },
};
