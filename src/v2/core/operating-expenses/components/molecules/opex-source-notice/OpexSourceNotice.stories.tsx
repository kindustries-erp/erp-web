import type { Meta, StoryObj } from "@storybook/react";

import { OpexNoticeTone, OpexSourceNotice } from "./OpexSourceNotice";

const meta: Meta<typeof OpexSourceNotice> = {
  title: "Core/OperatingExpenses/OpexSourceNotice",
  component: OpexSourceNotice,
  tags: ["autodocs"],
  args: {
    tone: OpexNoticeTone.INFO,
    children:
      "Dòng đồng bộ từ V1. Lần V1 sửa tiếp theo sẽ ghi đè thay đổi ở đây.",
  },
};

export default meta;
type Story = StoryObj<typeof OpexSourceNotice>;

export const Info: Story = {};
export const Locked: Story = {
  args: {
    tone: OpexNoticeTone.LOCKED,
    children: "Dòng ghi nhận từ phiếu chi, sửa tại Thu chi garage.",
  },
};
