import type { Meta, StoryObj } from "@storybook/react";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseVatCell } from "./GarageCaseVatCell";

const meta: Meta<typeof GarageCaseVatCell> = {
  title: "Core/CasesGarage/GarageCaseVatCell",
  component: GarageCaseVatCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseVatCell>;

const open = () => undefined;

export const NoInvoice: Story = {
  args: { item: caseItem(), onOpenFinancials: open },
};
export const Linked: Story = {
  args: {
    item: caseItem({ linkedInvoiceCount: 2, linkedInvoiceOutCount: 2 }),
    onOpenFinancials: open,
  },
};
