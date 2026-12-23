import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { financialStatementsKeys } from "../../../api/queries/useFinancialStatementsQuery";
import "../../../financialStatements.locale";
import { sampleTrialBalance } from "../../../test/financialStatements.fixtures";
import type { StatementFilterValue } from "../statement-filter-bar";
import { TrialBalancePanel } from "./TrialBalancePanel";

const filter: StatementFilterValue = {
  year: 2026,
  month: 0,
  book: "FINANCIAL",
  includePending: false,
};

/** Đổ sẵn cache React Query để story không gọi API. */
function PanelStory() {
  const [client] = React.useState(() => {
    const qc = new QueryClient({
      defaultOptions: { queries: { staleTime: Infinity, retry: false } },
    });
    qc.setQueryData(
      financialStatementsKeys.trialBalance(
        { book: "FINANCIAL", includePending: false },
        "2026-01-01",
        "2026-12-31",
      ),
      sampleTrialBalance,
    );
    return qc;
  });
  const [value, setValue] = React.useState(filter);
  return (
    <QueryClientProvider client={client}>
      <TrialBalancePanel filter={value} onFilterChange={setValue} />
    </QueryClientProvider>
  );
}

const meta: Meta<typeof PanelStory> = {
  title: "V2/Core/FinancialStatements/TrialBalancePanel",
  component: PanelStory,
};
export default meta;

export const Default: StoryObj<typeof PanelStory> = {};
