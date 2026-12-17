import type { Meta, StoryObj } from "@storybook/react";

import { InvoiceDrawerNetoffTab } from "./InvoiceDrawerNetoffTab";
import { netoffTabFixture } from "./invoiceDrawerNetoffTab.fixtures";

const meta: Meta<typeof InvoiceDrawerNetoffTab> = {
  title: "V2/Modules/InvoicesFinance/InvoiceDrawerNetoffTab",
  component: InvoiceDrawerNetoffTab,
  args: netoffTabFixture(),
};
export default meta;

type Story = StoryObj<typeof InvoiceDrawerNetoffTab>;

export const Open: Story = {};
export const HiddenAmount: Story = {
  args: netoffTabFixture({ hiddenAmount: 500000 }),
};
