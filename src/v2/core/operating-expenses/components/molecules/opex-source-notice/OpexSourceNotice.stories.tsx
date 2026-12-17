import type { Meta, StoryObj } from "@storybook/react";

import { OpexNoticeTone, OpexSourceNotice } from "./OpexSourceNotice";

const meta: Meta<typeof OpexSourceNotice> = {
  title: "Core/OperatingExpenses/OpexSourceNotice",
  component: OpexSourceNotice,
  tags: ["autodocs"],
  args: {
    tone: OpexNoticeTone.INFO,
    children: "Dòng chép từ V1 trước đây, nay không còn đồng bộ.",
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
