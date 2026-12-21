import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { InvoiceMatchSuggestion } from "@/v2/core/invoices";
import { matchSuggestionsQueryKey } from "../../api/queries/useInvoiceAdjustmentQueries";
import { matchSuggestions } from "./invoiceMatch.fixture";
import { InvoiceMatchDrawer } from "./InvoiceMatchDrawer";

const scope = { direction: "OUT" as const };
const withData = (data: InvoiceMatchSuggestion[]): Story["decorators"] => [
  (StoryView) => {
    const client = new QueryClient({
      defaultOptions: { queries: { staleTime: Infinity, retry: false } },
    });
    client.setQueryData(matchSuggestionsQueryKey(scope), data);
    return (
      <QueryClientProvider client={client}>
        <StoryView />
      </QueryClientProvider>
    );
  },
];

const meta: Meta<typeof InvoiceMatchDrawer> = {
  title: "Modules/InvoicesFinance/InvoiceMatchDrawer",
  component: InvoiceMatchDrawer,
  args: { scope, onClose: () => undefined },
};

export default meta;
type Story = StoryObj<typeof InvoiceMatchDrawer>;

export const Suggestions: Story = { decorators: withData(matchSuggestions) };
export const Empty: Story = { decorators: withData([]) };
