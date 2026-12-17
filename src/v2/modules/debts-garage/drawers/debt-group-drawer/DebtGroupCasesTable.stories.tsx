import type { Meta, StoryObj } from "@storybook/react";
import { storyCasesResult } from "../../test/debtsGarage.story";
import { DebtGroupCasesTable } from "./DebtGroupCasesTable";

const meta: Meta<typeof DebtGroupCasesTable> = {
  title: "Modules/DebtsGarage/DebtGroupCasesTable",
  component: DebtGroupCasesTable,
  args: {
    direction: "RECEIVABLE",
    data: storyCasesResult("RECEIVABLE"),
    loading: false,
    onQueryChange: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof DebtGroupCasesTable>;

export const Receivable: Story = {};

export const Payable: Story = {
  args: { direction: "PAYABLE", data: storyCasesResult("PAYABLE") },
};

export const Loading: Story = { args: { data: undefined, loading: true } };

export const Empty: Story = {
  args: { data: { items: [], total: 0, extra: null } },
};
