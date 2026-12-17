import type { Meta, StoryObj } from "@storybook/react";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseIssuedInvoiceCell } from "./GarageCaseIssuedInvoiceCell";

const meta: Meta<typeof GarageCaseIssuedInvoiceCell> = {
  title: "Core/CasesGarage/GarageCaseIssuedInvoiceCell",
  component: GarageCaseIssuedInvoiceCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseIssuedInvoiceCell>;

const open = () => undefined;

export const Empty: Story = {
  args: { item: caseItem(), onOpenFinancials: open },
};

export const SingleInvoice: Story = {
  args: {
    item: caseItem({
      linkedInvoiceCount: 1,
      linkedInvoiceOutCount: 1,
      linkedInvoiceNumbers: ["00001234"],
    }),
    onOpenFinancials: open,
  },
};

export const MultipleInvoices: Story = {
  args: {
    item: caseItem({
      linkedInvoiceCount: 3,
      linkedInvoiceOutCount: 2,
      linkedInvoiceInCount: 1,
      linkedInvoiceNumbers: ["00001234", "00005678"],
    }),
    onOpenFinancials: open,
  },
};
