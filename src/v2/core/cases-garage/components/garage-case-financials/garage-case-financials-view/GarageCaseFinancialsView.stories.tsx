import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseFinancials.locale";
import {
  financialSummary,
  linkedInvoice,
  settlement,
} from "../mocks/garageCaseFinancials.fixture";
import { GarageCaseFinancialsView } from "./GarageCaseFinancialsView";

const meta: Meta<typeof GarageCaseFinancialsView> = {
  title: "Core/CasesGarage/GarageCaseFinancialsView",
  component: GarageCaseFinancialsView,
  args: { onOpenDocument: () => undefined },
};

export default meta;

type Story = StoryObj<typeof GarageCaseFinancialsView>;

export const Completed: Story = {
  args: {
    summary: financialSummary(),
    settlements: [
      settlement(),
      settlement({ id: "st-2", settlementType: "PAYMENT" }),
    ],
    invoices: [linkedInvoice()],
  },
};
export const Empty: Story = {
  args: { summary: financialSummary(), settlements: [], invoices: [] },
};
export const Loading: Story = { args: { loading: true } };
export const Failed: Story = { args: { failed: true } };
