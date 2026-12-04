import type { Meta, StoryObj } from "@storybook/react";
import { LayoutDashboard, Boxes, Users } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2StatusBarTabsPopover } from "./V2StatusBarTabsPopover";

const meta: Meta<typeof V2StatusBarTabsPopover> = {
  title: "Components/Molecules/V2StatusBarTabsPopover",
  component: V2StatusBarTabsPopover,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
};
export default meta;

type Story = StoryObj<typeof V2StatusBarTabsPopover>;

export const Default: Story = {
  args: {
    trigger: (
      <V2Button type="button" variant="outline" size="xs">
        3 tabs
      </V2Button>
    ),
    tabs: [
      {
        id: "dashboard",
        label: "Tổng quan / Overview",
        icon: LayoutDashboard,
        isPinned: true,
        isClosable: false,
      },
      {
        id: "orders",
        label: "Đơn bán hàng / Sales Orders",
        icon: Boxes,
        isClosable: true,
      },
      {
        id: "customers",
        label: "Khách hàng / Customers",
        icon: Users,
        isClosable: true,
      },
    ],
    activeTabId: "orders",
    showTabBar: true,
    onToggleTabBar: () => undefined,
    onTabSelect: () => undefined,
    onTabPinToggle: () => undefined,
    onTabOpenExternal: () => undefined,
    onTabClose: () => undefined,
  },
};
