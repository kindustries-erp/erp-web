import type { Meta, StoryObj } from "@storybook/react";
import { LayoutGrid, Users } from "lucide-react";
import { V2Breadcrumb } from "./V2Breadcrumb";

const meta: Meta<typeof V2Breadcrumb> = {
  title: "Components/Molecules/V2Breadcrumb",
  component: V2Breadcrumb,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof V2Breadcrumb>;

export const DefaultTwoLevels: Story = {
  args: {
    items: [{ label: "Kế toán" }, { label: "Hóa đơn VAT" }],
  },
};

export const DeepPath: Story = {
  args: {
    items: [
      { label: "Kho vận" },
      { label: "Chứng từ kho" },
      { label: "Phiếu nhập kho" },
      { label: "NK-20261004-001" },
    ],
  },
};

export const WithLinks: Story = {
  args: {
    items: [
      { label: "Trang chủ", href: "/v2" },
      { label: "Bán hàng", href: "/v2/sales" },
      { label: "Đơn bán hàng" },
    ],
    mobileMode: "last-only",
  },
};

export const FullOnMobile: Story = {
  args: {
    items: [{ label: "Hệ thống" }, { label: "Phân quyền" }],
    mobileMode: "full",
  },
};

const menu = {
  section: {
    id: "system",
    label: "Hệ thống",
    items: [
      {
        id: "access",
        label: "Quản lý truy cập",
        icon: LayoutGrid,
        href: "#",
        children: [
          { id: "users", label: "Người dùng", icon: Users, href: "#" },
        ],
      },
    ],
  },
  activeId: "users",
  onNavigate: () => {},
};

export const WithMenus: Story = {
  args: {
    interactive: false,
    items: [
      { label: "Hệ thống", menu },
      { label: "Người dùng", menu },
    ],
    mobileMode: "full",
  },
};
