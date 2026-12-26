import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../../financialStatements.locale";
import { financialStatementsKeys } from "../../../api/queries/useFinancialStatementsQuery";
import type { StatementFilterValue } from "../statement-filter-bar";
import { CashflowStatementPanel } from "./CashflowStatementPanel";

const months = (v: number) => Array.from({ length: 12 }, () => v);
const client = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});
client.setQueryData(financialStatementsKeys.b03(2026), {
  form: "B03-DNN",
  regime: "TT133",
  year: 2026,
  branchId: null,
  rows: [
    {
      code: "01",
      label: "x",
      kind: "line",
      months: months(1_000_000),
      total: 12_000_000,
    },
    {
      code: "70",
      label: "x",
      kind: "balance",
      months: months(5_000_000),
      total: 17_000_000,
    },
  ],
});

function PanelStory() {
  const [filter, setFilter] = React.useState<StatementFilterValue>({
    year: 2026,
    month: 0,
    book: "FINANCIAL",
    includePending: false,
  });
  return (
    <QueryClientProvider client={client}>
      <CashflowStatementPanel filter={filter} onFilterChange={setFilter} />
    </QueryClientProvider>
  );
}

const meta: Meta<typeof PanelStory> = {
  title: "V2/Core/FinancialStatements/CashflowStatementPanel",
  component: PanelStory,
};
export default meta;

export const Default: StoryObj<typeof PanelStory> = {};
