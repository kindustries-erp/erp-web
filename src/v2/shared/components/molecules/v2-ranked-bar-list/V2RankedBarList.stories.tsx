import type { Meta, StoryObj } from "@storybook/react";
import { V2_CHART_SERIES } from "@/v2/shared/utils/v2ChartPalette";
import { V2RankedBarList } from "./V2RankedBarList";

const meta: Meta<typeof V2RankedBarList> = {
  title: "Components/Molecules/V2RankedBarList",
  component: V2RankedBarList,
  tags: ["autodocs"],
  args: {
    ariaLabel: "Khách hàng mua nhiều nhất",
    emptyLabel: "Chưa có số liệu",
    color: V2_CHART_SERIES.light[1],
    formatValue: (value) => value.toLocaleString("vi-VN"),
    items: [
      { key: "a", label: "Công ty Ví dụ A", value: 640, onSelect: () => {} },
      { key: "b", label: "Công ty Ví dụ B", value: 420, onSelect: () => {} },
      { key: "rest", label: "Các khách còn lại", value: 300, muted: true },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof V2RankedBarList>;

export const Default: Story = {};
export const Empty: Story = { args: { items: [] } };
