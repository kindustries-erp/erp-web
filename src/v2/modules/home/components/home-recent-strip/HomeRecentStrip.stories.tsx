import type { Meta, StoryObj } from "@storybook/react";
import { HomeRecentStrip } from "./HomeRecentStrip";

const meta: Meta<typeof HomeRecentStrip> = {
  title: "Modules/Home/HomeRecentStrip",
  component: HomeRecentStrip,
  tags: ["autodocs"],
  args: {
    items: [
      { id: "customers-v2", label: "Khách hàng (v2)", onOpen: () => undefined },
      { id: "cashflow", label: "Dòng tiền", onOpen: () => undefined },
      {
        id: "cases-garage",
        label: "Hoạt động garage (v2)",
        onOpen: () => undefined,
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof HomeRecentStrip>;

export const Default: Story = {};
