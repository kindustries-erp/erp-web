import type { Meta, StoryObj } from "@storybook/react";
import { Boxes } from "lucide-react";
import { HomeCardRow } from "./HomeCardRow";

const meta: Meta<typeof HomeCardRow> = {
  title: "Modules/Home/HomeCardRow",
  component: HomeCardRow,
  tags: ["autodocs"],
  args: {
    label: "Đơn bán hàng",
    action: { href: "#", icon: Boxes },
    onViewGuide: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof HomeCardRow>;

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
