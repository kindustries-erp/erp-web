import type { Meta, StoryObj } from "@storybook/react";
import { Boxes } from "lucide-react";
import { ErpHomeCardRow } from "./ErpHomeCardRow";

const meta: Meta<typeof ErpHomeCardRow> = {
  title: "Modules/ErpHome/ErpHomeCardRow",
  component: ErpHomeCardRow,
  tags: ["autodocs"],
  args: {
    label: "Đơn bán hàng",
    action: { href: "#", icon: Boxes },
    onViewGuide: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof ErpHomeCardRow>;

export const Default: Story = {};

export const Locked: Story = {
  args: {
    action: {
      icon: Boxes,
      locked: true,
      lockedReason: "Bạn chưa có quyền mở trang này",
    },
  },
};
