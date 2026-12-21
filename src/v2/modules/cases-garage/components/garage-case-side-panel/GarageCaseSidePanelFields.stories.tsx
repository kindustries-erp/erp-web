import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { buildCaseDetail } from "@/v2/core/cases-garage/components/garage-case-side-panel/mocks/garageCaseSidePanel.fixture";
import { ConnectedCaseAttributes } from "./GarageCaseSidePanelFields";

const client = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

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
    record: buildCaseDetail(),
  },
};
