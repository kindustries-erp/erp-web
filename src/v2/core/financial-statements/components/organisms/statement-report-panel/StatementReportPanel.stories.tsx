import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { financialStatementsKeys } from "../../../api/queries/useFinancialStatementsQuery";
import "../../../financialStatements.locale";
import { sampleB02Report } from "../../../test/financialStatements.fixtures";
import type { StatementFilterValue } from "../statement-filter-bar";
import { StatementReportPanel } from "./StatementReportPanel";

const filter: StatementFilterValue = {
  year: 2026,
  month: 0,
  book: "FINANCIAL",
  includePending: false,
};

/** B02 theo tháng; cache đổ sẵn nên story không gọi API. */
function PanelStory() {
  const [client] = React.useState(() => {
    const qc = new QueryClient({
      defaultOptions: { queries: { staleTime: Infinity, retry: false } },
    });
    qc.setQueryData(
      financialStatementsKeys.report(
        "b02",
        { book: "FINANCIAL", includePending: false },
        2026,
        undefined,
      ),
      sampleB02Report,
    );
    return qc;
  });
  const [value, setValue] = React.useState(filter);
  return (
    <QueryClientProvider client={client}>
      <StatementReportPanel
        form="b02"
        filter={value}
        onFilterChange={setValue}
      />
    </QueryClientProvider>
  );
}

const meta: Meta<typeof PanelStory> = {
  title: "V2/Core/FinancialStatements/StatementReportPanel",
  component: PanelStory,
};
export default meta;

export const IncomeStatement: StoryObj<typeof PanelStory> = {};
