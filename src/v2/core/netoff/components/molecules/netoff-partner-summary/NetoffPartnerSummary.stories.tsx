import type { Meta, StoryObj } from "@storybook/react";

import { NetoffPartnerSummary } from "./NetoffPartnerSummary";

const meta: Meta<typeof NetoffPartnerSummary> = {
  title: "Core/Netoff/NetoffPartnerSummary",
  component: NetoffPartnerSummary,
  args: {
    overview: {
      name: "Công ty Phụ tùng An Phát",
      taxCode: "0301234567",
      openTotal: 30_000_000,
      openCount: 4,
      unallocated: 2_000_000,
      otherPartnerCodes: [],
    },
    sourceRemaining: 12_000_000,
    actionable: true,
    proposalCount: 2,
    onDistribute: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof NetoffPartnerSummary>;

export const Default: Story = {};

export const NothingOpen: Story = { args: { proposalCount: 0 } };

export const ReadOnly: Story = { args: { actionable: false } };

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
