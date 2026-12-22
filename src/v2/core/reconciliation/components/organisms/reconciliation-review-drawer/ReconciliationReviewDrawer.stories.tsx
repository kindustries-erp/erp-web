import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationReviewDrawer } from "./ReconciliationReviewDrawer";
import {
  REVIEW_CHANGES_MOCK,
  REVIEW_MOCK,
} from "./ReconciliationReviewDrawer.mock";

const meta: Meta<typeof ReconciliationReviewDrawer> = {
  title: "V2/Core/Reconciliation/ReconciliationReviewDrawer",
  component: ReconciliationReviewDrawer,
  args: {
    open: true,
    onClose: () => undefined,
    review: REVIEW_MOCK,
    changes: REVIEW_CHANGES_MOCK,
    fileName: "doi-chieu-pdv-2026-12.xlsx",
    view: { rowColumns: [] },
    selected: ["create:8"],
    onSelectionChange: () => undefined,
    canApply: true,
    applying: false,
    confirming: false,
    onConfirmingChange: () => undefined,
    onApply: () => Promise.resolve(true),
  },
};
export default meta;

type Story = StoryObj<typeof ReconciliationReviewDrawer>;

export const Default: Story = {};
export const ReadOnly: Story = { args: { canApply: false } };
