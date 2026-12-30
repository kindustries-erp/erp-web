import type { Meta, StoryObj } from "@storybook/react";

import { InvoiceDrawerVoucherLinks } from "./InvoiceDrawerVoucherLinks";
import { netoffTabFixture } from "./invoiceDrawerNetoffTab.fixtures";

const { links, canUpdate } = netoffTabFixture();

const meta: Meta<typeof InvoiceDrawerVoucherLinks> = {
  title: "V2/Modules/InvoicesFinance/InvoiceDrawerVoucherLinks",
  component: InvoiceDrawerVoucherLinks,
  args: { links, canUpdate },
};
export default meta;

type Story = StoryObj<typeof InvoiceDrawerVoucherLinks>;

export const Empty: Story = {};
export const LoadError: Story = {
  args: { links: { ...links, error: new Error("Lỗi mạng") } },
};
