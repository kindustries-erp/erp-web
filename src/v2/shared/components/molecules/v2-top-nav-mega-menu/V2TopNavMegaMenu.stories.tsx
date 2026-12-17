import type { Meta, StoryObj } from "@storybook/react";
import { Boxes, Users, Shield, FileText } from "lucide-react";
import { V2TopNavMegaMenu } from "./V2TopNavMegaMenu";

const meta: Meta<typeof V2TopNavMegaMenu> = {
  title: "Components/Molecules/V2TopNavMegaMenu",
  component: V2TopNavMegaMenu,
  decorators: [
    (Story) => (
      <div className="relative w-full max-w-5xl min-h-[260px] bg-surface border border-border rounded-xl p-4">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof V2TopNavMegaMenu>;

export const DefaultSection: Story = {
  args: {
    activeId: "orders",
    section: {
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
        {
          id: "after-sales",
          label: "Sau bán hàng",
          icon: Shield,
          href: "/after",
        },
      ],
    },
  },
};

export const WithSubGroups: Story = {
  args: {
    activeId: "roles",
    section: {
      id: "sec-settings",
      label: "Hệ thống",
      items: [
        {
          id: "sub-access",
          label: "Quản lý truy cập",
          icon: Shield,
          href: "/users",
          children: [
            { id: "users", label: "Người dùng", icon: Users, href: "/users" },
            { id: "roles", label: "Phân quyền", icon: Shield, href: "/roles" },
            { id: "audit", label: "Nhật ký", icon: FileText, href: "/audit" },
          ],
        },
      ],
    },
  },
};
