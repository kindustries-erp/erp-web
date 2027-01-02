import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceReconcileDrawer } from "./InvoiceReconcileDrawer";

const meta: Meta<typeof InvoiceReconcileDrawer> = {
  title: "V2/Modules/InvoicesFinance/InvoiceReconcileDrawer",
  component: InvoiceReconcileDrawer,
  args: { sources: ["BANK", "CASH"], onClose: () => undefined },
};
export default meta;
type Story = StoryObj<typeof InvoiceReconcileDrawer>;

export const Default: Story = {};
