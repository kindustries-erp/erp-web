import type { Meta, StoryObj } from "@storybook/react";
import { FileText, ShoppingBag } from "lucide-react";
import type { HomeStageColumn } from "../../data/homeWorkflowView";
import { HomeFlowStepper } from "./HomeFlowStepper";

const STAGES: HomeStageColumn[] = [
  {
    id: "setup",
    title: "Danh mục & thiết lập",
    stepNumber: 1,
    cards: [
      {
        id: "erp-customers",
        laneId: "sec-sales",
        column: "setup",
        stageLabel: "Danh mục & thiết lập",
        label: "Khách hàng",
        target: {
          id: "erp-customers",
          labelKey: "v2.nav.items.customers",
          fallback: "Khách hàng",
          href: "/customers",
          icon: ShoppingBag,
        },
      },
    ],
  },
  {
    id: "request",
    title: "Yêu cầu & chứng từ",
    stepNumber: 2,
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
          icon: FileText,
        },
      },
    ],
  },
];

const meta: Meta<typeof HomeFlowStepper> = {
  title: "Modules/Home/HomeFlowStepper",
  component: HomeFlowStepper,
  tags: ["autodocs"],
  args: {
    title: "Bán hàng",
    stages: STAGES,
    actions: {
      "erp-customers": { href: "#", icon: ShoppingBag },
      "erp-sales-orders": { href: "#", icon: FileText },
    },
    onViewGuide: () => undefined,
    onCardContextMenu: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof HomeFlowStepper>;

export const Default: Story = {};
