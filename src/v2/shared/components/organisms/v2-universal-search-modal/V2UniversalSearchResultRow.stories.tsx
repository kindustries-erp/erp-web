import type { Meta, StoryObj } from "@storybook/react";
import { FileText } from "lucide-react";
import { V2UniversalSearchResultRow } from "./V2UniversalSearchResultRow";
import type { V2SearchItem } from "./V2UniversalSearchModal.type";

const meta: Meta<typeof V2UniversalSearchResultRow> = {
  title: "Components/Organisms/V2UniversalSearchResultRow",
  component: V2UniversalSearchResultRow,
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-[520px] p-2">
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2UniversalSearchResultRow>;

const menuItem: V2SearchItem = {
  id: "sales-orders",
  title: "Đơn bán hàng",
  group: "Bán hàng",
  category: "BÁN HÀNG",
  section: "menu",
  icon: <FileText className="w-4 h-4" />,
};

const openTabItem: V2SearchItem = {
  id: "sales-orders__2",
  title: "Đơn bán hàng #2",
  section: "open-tab",
  instanceId: "sales-orders__2",
  isActive: false,
  isPinned: false,
  icon: <FileText className="w-4 h-4" />,
};

export const MenuItem: Story = {
  args: {
    item: menuItem,
    isSelected: false,
    onSelect: () => undefined,
    onHover: () => undefined,
  },
};

export const OpenTabActive: Story = {
  args: {
    item: { ...openTabItem, isActive: true },
    isSelected: true,
    onSelect: () => undefined,
    onHover: () => undefined,
  },
};

export const OpenTabPinned: Story = {
  args: {
    item: { ...openTabItem, isPinned: true },
    isSelected: false,
    onSelect: () => undefined,
    onHover: () => undefined,
  },
};
