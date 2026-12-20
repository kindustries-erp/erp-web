import type { Meta, StoryObj } from "@storybook/react";
import { ShoppingBag } from "lucide-react";
import type { HomeViewCard } from "../../data/homeWorkflowView";
import { HomeWorkflowCard } from "./HomeWorkflowCard";

const SAMPLE_CARD: HomeViewCard = {
  id: "erp-sales-orders",
  laneId: "sec-sales",
  column: "request",
  stageLabel: "Yêu cầu & chứng từ",
  label: "Đơn bán hàng",
  purpose: "Tạo và theo dõi đơn đặt hàng từ khách hàng.",
  target: {
    id: "erp-sales-orders",
    labelKey: "v2.nav.items.salesOrders",
    fallback: "Đơn bán hàng",
    href: "/erp-sales-orders",
    icon: ShoppingBag,
  },
};

const meta: Meta<typeof HomeWorkflowCard> = {
  title: "Modules/Home/HomeWorkflowCard",
  component: HomeWorkflowCard,
  tags: ["autodocs"],
  args: {
    card: SAMPLE_CARD,
    action: { href: "#", icon: ShoppingBag },
    showStageBadge: true,
    onViewGuide: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof HomeWorkflowCard>;

export const Default: Story = {};

export const Locked: Story = {
  args: {
    action: {
      icon: ShoppingBag,
      locked: true,
      lockedReason: "Bạn chưa có quyền mở trang này",
    },
  },
};
