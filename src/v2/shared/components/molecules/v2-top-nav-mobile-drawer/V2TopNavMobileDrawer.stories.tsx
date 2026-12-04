import type { Meta, StoryObj } from "@storybook/react";
import { Boxes, Users, Wallet } from "lucide-react";
import { V2TopNavMobileDrawer } from "./V2TopNavMobileDrawer";

const meta: Meta<typeof V2TopNavMobileDrawer> = {
  title: "Components/Molecules/V2TopNavMobileDrawer",
  component: V2TopNavMobileDrawer,
};

export default meta;
type Story = StoryObj<typeof V2TopNavMobileDrawer>;

export const OpenDrawer: Story = {
  args: {
    open: true,
    onOpenChange: () => {},
    appName: "ERP System",
    activeId: "orders",
    sections: [
      {
        id: "sec-sales",
        label: "Bán hàng",
        items: [
          { id: "orders", label: "Đơn bán hàng", icon: Boxes, href: "/orders" },
          {
            id: "customers",
            label: "Khách hàng",
            icon: Users,
            href: "/customers",
          },
        ],
      },
      {
        id: "sec-acc",
        label: "Kế toán",
        items: [
          {
            id: "cashflow",
            label: "Dòng tiền",
            icon: Wallet,
            href: "/cashflow",
          },
        ],
      },
    ],
  },
};
