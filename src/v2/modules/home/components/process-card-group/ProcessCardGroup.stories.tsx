import type { Meta, StoryObj } from "@storybook/react";
import { Settings, ShoppingBag } from "lucide-react";
import type { HomeViewCard } from "../../data/homeWorkflowView";
import { ProcessCardGroup } from "./ProcessCardGroup";

const card: HomeViewCard = {
  id: "posting-rules",
  laneId: "sec-accounting",
  column: "request",
  stageLabel: "Thiết lập",
  label: "Quy tắc hạch toán",
  purpose: "Chọn tài khoản cho từng phân loại.",
  target: {
    id: "posting-rules",
    labelKey: "v2.nav.items.postingRules",
    fallback: "Quy tắc hạch toán",
    href: "/posting-rules",
    icon: ShoppingBag,
  },
};

const meta: Meta<typeof ProcessCardGroup> = {
  title: "Modules/Home/ProcessCardGroup",
  component: ProcessCardGroup,
  args: {
    testId: "process-setup",
    title: "Thiết lập",
    description: "Làm một lần trước khi bắt đầu",
    icon: <Settings className="h-4 w-4" />,
    cards: [card],
    actions: { [card.id]: { href: "#", icon: ShoppingBag } },
    onViewGuide: () => undefined,
  },
};
export default meta;

type Story = StoryObj<typeof ProcessCardGroup>;

export const Vietnamese: Story = {};
export const English: Story = {
  args: {
    title: "Setup",
    description: "Do this once before you start",
    cards: [{ ...card, label: "Posting rules", purpose: "Pick accounts." }],
  },
};
