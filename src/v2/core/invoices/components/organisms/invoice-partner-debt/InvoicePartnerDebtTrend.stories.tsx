import type { Meta, StoryObj } from "@storybook/react";
import "../../../locales/invoices.locale";
import { InvoicePartnerDebtTrend } from "./InvoicePartnerDebtTrend";
import { partnerDebtFixture } from "./invoicePartnerDebt.fixture";

const meta: Meta<typeof InvoicePartnerDebtTrend> = {
  title: "Core/Invoices/InvoicePartnerDebtTrend",
  component: InvoicePartnerDebtTrend,
  args: { months: partnerDebtFixture.months, direction: "OUT" },
};

export default meta;
type Story = StoryObj<typeof InvoicePartnerDebtTrend>;

export const Receivable: Story = {};
export const Payable: Story = { args: { direction: "IN" } };
