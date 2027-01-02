import type { Meta, StoryObj } from "@storybook/react";
import { V2Text } from "@/v2/shared/components";
import { ReconciliationBranchGate } from "./ReconciliationBranchGate";

const meta: Meta<typeof ReconciliationBranchGate> = {
  title: "Core/Reconciliation/ReconciliationBranchGate",
  component: ReconciliationBranchGate,
  args: {
    collections: ["invoices"],
    children: <V2Text>Trang đối soát</V2Text>,
  },
};
export default meta;

export const Default: StoryObj<typeof ReconciliationBranchGate> = {};
