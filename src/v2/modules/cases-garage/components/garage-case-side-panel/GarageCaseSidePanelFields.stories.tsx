import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { GarageCaseDetail } from "@/v2/core/cases-garage";
import { ConnectedCaseAttributes } from "./GarageCaseSidePanelFields";

const client = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const SAMPLE_RECORD = {
  id: "case-story-1",
  caseCode: "GR-PDV2612-0001",
  origin: "NATIVE",
  overriddenFields: [],
  services: [],
  dataWarnings: [],
  accountKey: null,
  classification: null,
  excludeFromReports: false,
  excludeFromDebt: false,
} as unknown as GarageCaseDetail;

const meta: Meta<typeof ConnectedCaseAttributes> = {
  title: "Modules/CasesGarage/ConnectedCaseAttributes",
  component: ConnectedCaseAttributes,
  decorators: [
    (Story) => (
      <QueryClientProvider client={client}>
        <div className="max-w-sm p-4">
          <Story />
        </div>
      </QueryClientProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ConnectedCaseAttributes>;

export const ViewMode: Story = {
  args: {
    record: SAMPLE_RECORD,
  },
};
