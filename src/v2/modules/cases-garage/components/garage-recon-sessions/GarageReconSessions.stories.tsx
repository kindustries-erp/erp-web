import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { casesKeys } from "../../api/queries/casesKeys";
import { GarageReconSessions } from "./GarageReconSessions";

const client = new QueryClient({
  defaultOptions: { queries: { queryFn: async () => [] } },
});
client.setQueryData(
  [...casesKeys.all, "reconciliation-sessions"],
  [
    {
      id: "s1",
      dateFrom: "2026-07-01",
      dateTo: "2026-07-31",
      caseIds: [],
      caseCodes: [],
      filled: 5,
      savedAt: "2027-01-01T02:00:00Z",
    },
  ],
);

const meta: Meta<typeof GarageReconSessions> = {
  title: "V2/Modules/CasesGarage/GarageReconSessions",
  component: GarageReconSessions,
  decorators: [
    (Story) => (
      <QueryClientProvider client={client}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: { onOpen: () => undefined },
};
export default meta;

export const Default: StoryObj<typeof GarageReconSessions> = {};
