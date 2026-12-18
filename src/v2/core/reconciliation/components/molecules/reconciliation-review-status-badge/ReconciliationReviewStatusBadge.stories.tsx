import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationReviewStatusBadge } from "./ReconciliationReviewStatusBadge";

const meta: Meta<typeof ReconciliationReviewStatusBadge> = {
  title: "V2/Core/Reconciliation/ReconciliationReviewStatusBadge",
  component: ReconciliationReviewStatusBadge,
  args: { status: "CREATE" },
};
export default meta;

type Story = StoryObj<typeof ReconciliationReviewStatusBadge>;

export const Create: Story = {};
export const Warning: Story = { args: { status: "WARNING" } };
export const Error: Story = { args: { status: "ERROR" } };
