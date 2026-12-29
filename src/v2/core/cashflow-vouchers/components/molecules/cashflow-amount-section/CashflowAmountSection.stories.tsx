import type { Meta, StoryObj } from "@storybook/react";
import { CashflowAmountSection } from "./CashflowAmountSection";

const meta: Meta<typeof CashflowAmountSection> = {
  title: "V2/Core/CashflowVouchers/AmountSection",
  component: CashflowAmountSection,
  args: {
    figures: [
      { key: "used", label: "Đã trừ", value: 3_000_000 },
      { key: "rest", label: "Còn lại", value: 2_000_000 },
    ],
  },
};
export default meta;
export const Default: StoryObj<typeof CashflowAmountSection> = {};
