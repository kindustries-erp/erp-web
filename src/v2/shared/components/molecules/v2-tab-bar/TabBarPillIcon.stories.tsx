import type { Meta, StoryObj } from "@storybook/react";
import { FileText } from "@/v2/shared/components/atoms";
import { TabBarPillIcon } from "./TabBarPillIcon";
import { V2TabBarVariant } from "./V2TabBar.type";

const meta: Meta<typeof TabBarPillIcon> = {
  title: "Components/Molecules/V2TabBar/PillIcon",
  component: TabBarPillIcon,
};

export default meta;
type Story = StoryObj<typeof TabBarPillIcon>;

export const ActiveHeader: Story = {
  args: {
    tab: { id: "orders", label: "Đơn hàng", icon: FileText },
    variant: V2TabBarVariant.HEADER,
    isActive: true,
    isPinned: false,
  },
};

export const PinnedHeader: Story = {
  args: {
    tab: { id: "home", label: "Trang chủ", isPinned: true },
    variant: V2TabBarVariant.HEADER,
    isActive: false,
    isPinned: true,
  },
};
