import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationPeriods } from "./ReconciliationPeriods";

const meta: Meta<typeof ReconciliationPeriods> = {
  title: "V2/Core/Reconciliation/ReconciliationPeriods",
  component: ReconciliationPeriods,
  args: { onOpen: () => undefined },
};
export default meta;

export const Default: StoryObj<typeof ReconciliationPeriods> = {};
