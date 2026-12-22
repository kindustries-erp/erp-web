import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationReviewSummary } from "./ReconciliationReviewSummary";

const meta: Meta<typeof ReconciliationReviewSummary> = {
  title: "V2/Core/Reconciliation/ReconciliationReviewSummary",
  component: ReconciliationReviewSummary,
  args: {
    counts: {
      groups: 12,
      rows: 40,
      error: 2,
      warning: 1,
      create: 5,
      link: 3,
      mismatch: 1,
      missing: 0,
      unchanged: 28,
    },
  },
};
export default meta;

type Story = StoryObj<typeof ReconciliationReviewSummary>;

export const Default: Story = {};
