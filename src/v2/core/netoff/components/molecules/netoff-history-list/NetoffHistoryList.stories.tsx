import type { Meta, StoryObj } from "@storybook/react";

import type { NetoffHistoryItem } from "../../../domain/types/netoff.types";
import { NetoffHistoryList } from "./NetoffHistoryList";

const item: NetoffHistoryItem = {
  id: "a1",
  code: "HD-00012",
  amount: 5_000_000,
  origin: "MANUAL",
  createdAt: "2026-12-10T08:30:00Z",
  createdBy: "Kế toán A",
  reversedAt: null,
  reversedBy: null,
  reverseReason: null,
  batchFileName: null,
};

const meta: Meta<typeof NetoffHistoryList> = {
  title: "Core/Netoff/NetoffHistoryList",
  component: NetoffHistoryList,
  args: {
    items: [
      item,
      {
        ...item,
        id: "a2",
        code: "HD-00009",
        origin: "LEGACY",
        reversedAt: "2026-12-11T02:00:00Z",
        reversedBy: "Kế toán B",
        reverseReason: "Cấn nhầm hóa đơn",
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof NetoffHistoryList>;

export const Default: Story = {};

export const Empty: Story = { args: { items: [] } };

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
