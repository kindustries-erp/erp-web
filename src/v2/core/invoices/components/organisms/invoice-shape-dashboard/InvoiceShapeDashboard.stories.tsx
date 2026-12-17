import type { Meta, StoryObj } from "@storybook/react";
import type { InvoiceDashboardView } from "../../../domain/rules/invoiceDashboard.logic";
import { InvoiceShapeDashboard } from "./InvoiceShapeDashboard";

const SAMPLE_DATA: InvoiceDashboardView = {
  kpis: {
    sales: 450_000_000,
    purchases: 280_000_000,
    vatOut: 45_000_000,
    vatNet: 17_000_000,
  },
  labels: ["T8", "T9", "T10"],
  cashSeries: [
    {
      key: "cash-in",
      label: "Mua vào",
      data: [90_000_000, 95_000_000, 95_000_000],
    },
    {
      key: "cash-out",
      label: "Bán ra",
      data: [140_000_000, 150_000_000, 160_000_000],
    },
  ],
  vatSeries: [
    {
      key: "vat-in",
      label: "VAT vào",
      data: [9_000_000, 9_500_000, 9_500_000],
    },
    {
      key: "vat-out",
      label: "VAT ra",
      data: [14_000_000, 15_000_000, 16_000_000],
    },
  ],
  partnerLabels: ["Công ty An Phát", "Công ty Hòa Bình"],
  partnerShare: [62, 38],
};

const meta: Meta<typeof InvoiceShapeDashboard> = {
  title: "Core/Invoices/InvoiceShapeDashboard",
  component: InvoiceShapeDashboard,
  args: {
    data: SAMPLE_DATA,
    isLoading: false,
    isError: false,
    onRetry: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceShapeDashboard>;

export const Default: Story = {};

export const EmptyPartners: Story = {
  args: {
    data: { ...SAMPLE_DATA, partnerLabels: [], partnerShare: [] },
  },
};

export const Loading: Story = {
  args: { data: undefined, isLoading: true },
};

export const ErrorState: Story = {
  args: { data: undefined, isError: true },
};
