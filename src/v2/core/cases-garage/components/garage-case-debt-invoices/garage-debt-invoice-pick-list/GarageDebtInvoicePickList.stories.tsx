import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseDebtInvoices.locale";
import { debtInvoiceCandidate } from "../mocks/garageCaseDebtInvoices.fixture";
import { GarageDebtInvoicePickList } from "./GarageDebtInvoicePickList";

const invoice = debtInvoiceCandidate();

const meta: Meta<typeof GarageDebtInvoicePickList> = {
  title: "Core/CasesGarage/GarageDebtInvoicePickList",
  component: GarageDebtInvoicePickList,
  args: {
    draft: { [invoice.invoiceId]: { invoice, amount: invoice.remaining } },
    missingAmount: invoice.remaining,
    data: {
      items: [invoice],
      pagination: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    },
    query: { search: "", page: 1, pageSize: 20 },
    loading: false,
    failed: false,
    disabled: false,
    onQueryChange: () => undefined,
    onChange: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof GarageDebtInvoicePickList>;

export const Default: Story = {};
export const Failed: Story = { args: { data: undefined, failed: true } };
