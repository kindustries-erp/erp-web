import type { Meta, StoryObj } from "@storybook/react";
import { Boxes, Car } from "lucide-react";
import { HomePage } from "./HomePage";

const meta: Meta<typeof HomePage> = {
  title: "Modules/Home/HomePage",
  component: HomePage,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="h-screen">
        <Story />
      </div>
    ),
  ],
  args: {
    isAdmin: false,
    isImpersonating: false,
    onNavigate: () => undefined,
    sections: [
      {
        id: "sec-sales",
        labelKey: "v2.nav.sections.sales",
        fallback: "BÁN HÀNG",
        items: [
          {
            id: "erp-sales-orders",
            labelKey: "v2.nav.items.erpSalesOrders",
            fallback: "Đơn bán hàng",
            href: "/erp-sales-orders",
            icon: Boxes,
          },
        ],
      },
      {
        id: "sec-garage",
        labelKey: "v2.nav.sections.garage",
        fallback: "GARAGE",
        items: [
          {
            id: "garage-cases",
            labelKey: "v2.nav.items.garageCases",
            fallback: "Hoạt động garage",
            href: "/garage-cases",
            icon: Car,
            adminOnly: true,
          },
        ],
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof HomePage>;

export const Default: Story = {};

export const Admin: Story = { args: { isAdmin: true } };
