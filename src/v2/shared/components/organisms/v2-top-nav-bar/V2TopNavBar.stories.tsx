import type { Meta, StoryObj } from "@storybook/react";
import { Boxes, Users, Wallet, LayoutDashboard } from "lucide-react";
import { V2TopNavBar } from "./V2TopNavBar";

const meta: Meta<typeof V2TopNavBar> = {
  title: "Components/Organisms/V2TopNavBar",
  component: V2TopNavBar,
  decorators: [
    (Story) => (
      <div className="w-full max-w-6xl min-h-[320px] p-4 bg-background">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof V2TopNavBar>;

export const Default: Story = {
  args: {
    appName: "Hệ thống ERP",
    activeId: "orders",
    onSearchClick: () => {},
    sections: [
      {
        id: "sec-dashboard",
        items: [
          {
            id: "dashboard",
            label: "Tổng quan",
            icon: LayoutDashboard,
            href: "/dashboard",
          },
        ],
      },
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
