import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationHistoryPager } from "./ReconciliationHistoryPager";

const meta: Meta<typeof ReconciliationHistoryPager> = {
  title: "Core/Reconciliation/ReconciliationHistoryPager",
  component: ReconciliationHistoryPager,
  args: { page: 1, totalPages: 3, onPageChange: () => undefined },
};
export default meta;
type Story = StoryObj<typeof ReconciliationHistoryPager>;

export const FirstPage: Story = {};
export const LastPage: Story = { args: { page: 3 } };
