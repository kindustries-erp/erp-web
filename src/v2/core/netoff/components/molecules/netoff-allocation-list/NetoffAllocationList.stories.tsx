import type { Meta, StoryObj } from "@storybook/react";

import { NetoffAllocationList } from "./NetoffAllocationList";

const meta: Meta<typeof NetoffAllocationList> = {
  title: "V2/Core/Netoff/NetoffAllocationList",
  component: NetoffAllocationList,
  args: {
    canUpdate: true,
    onReverse: () => {},
    onChangeAmount: async () => true,
    items: [
      {
        id: "a1",
        targetId: "i1",
        code: "C26T-12",
        issueDate: "2026-11-01",
        partnerName: "Công ty A",
        totalAmount: 5000000,
        invoiceRemaining: 3000000,
        amount: 2000000,
        origin: "LEGACY",
      },
    ],
  },
};
export default meta;

type Story = StoryObj<typeof NetoffAllocationList>;

export const Editable: Story = {};
export const ReadOnly: Story = { args: { canUpdate: false } };
export const Empty: Story = { args: { items: [] } };
