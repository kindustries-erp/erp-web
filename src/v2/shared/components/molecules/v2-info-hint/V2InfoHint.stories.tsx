import type { Meta, StoryObj } from "@storybook/react";
import { V2InfoHint } from "./V2InfoHint";

const meta: Meta<typeof V2InfoHint> = {
  title: "Components/Molecules/V2InfoHint",
  component: V2InfoHint,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof V2InfoHint>;

export const Default: Story = {
  args: {
    ariaLabel: "Mô tả",
    content:
      "Phiếu chưa phát sinh tiền, không trừ công nợ cho tới khi xác nhận.",
  },
};

export const WithTitle: Story = {
  args: {
    ariaLabel: "Mô tả",
    title: "Phiếu dự kiến",
    content:
      "Phiếu chưa phát sinh tiền, không trừ công nợ cho tới khi xác nhận.",
    size: 16,
  },
};
