import type { Meta, StoryObj } from "@storybook/react";
import { ShoppingBag } from "lucide-react";
import type { HomeLaneGroup } from "../../data/homeWorkflowView";
import { HomeLaneList } from "./HomeLaneList";

const GROUPS: HomeLaneGroup[] = [
  {
    id: "sec-sales",
    title: "Bán hàng",
    tone: "green",
    unlockedCount: 1,
    totalCount: 1,
    cards: [
      {
        id: "erp-sales-orders",
        laneId: "sec-sales",
        column: "request",
        stageLabel: "Yêu cầu & chứng từ",
        label: "Đơn bán hàng",
        target: {
          id: "erp-sales-orders",
          labelKey: "v2.nav.items.salesOrders",
          fallback: "Đơn bán hàng",
          href: "/erp-sales-orders",
          icon: ShoppingBag,
        },
      },
    ],
  },
];

const meta: Meta<typeof HomeLaneList> = {
  title: "Modules/Home/HomeLaneList",
  component: HomeLaneList,
  tags: ["autodocs"],
  args: {
    groups: GROUPS,
    actions: { "erp-sales-orders": { href: "#", icon: ShoppingBag } },
    onViewGuide: () => undefined,
    onCardContextMenu: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof HomeLaneList>;

export const Default: Story = {};
