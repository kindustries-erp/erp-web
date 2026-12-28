import type { Meta, StoryObj } from "@storybook/react";
import "../../../locales/invoices.locale";
import { invoiceOverviewFixture } from "./invoiceShapeDashboard.fixture";
import { InvoiceShapeDashboard } from "./InvoiceShapeDashboard";

const noop = () => undefined;

const meta: Meta<typeof InvoiceShapeDashboard> = {
  title: "Core/Invoices/InvoiceShapeDashboard",
  component: InvoiceShapeDashboard,
  args: {
    data: invoiceOverviewFixture,
    isLoading: false,
    isError: false,
    onRetry: noop,
    period: "2026-12",
    range: {
      from: "2026-12-01",
      to: "2026-12-26",
      compareFrom: "2026-11-01",
      compareTo: "2026-11-26",
    },
    onPeriodChange: noop,
    onOpenMonth: noop,
    onOpenPartner: noop,
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceShapeDashboard>;

export const Default: Story = {};
export const EmptyPartners: Story = {
  args: {
    data: {
      ...invoiceOverviewFixture,
      customers: { items: [], others: 0 },
      suppliers: { items: [], others: 0 },
    },
  },
};
export const Loading: Story = { args: { data: undefined, isLoading: true } };
export const ErrorState: Story = { args: { data: undefined, isError: true } };
