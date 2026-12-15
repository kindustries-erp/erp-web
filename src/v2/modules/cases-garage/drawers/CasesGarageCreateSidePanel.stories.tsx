import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createEmptyGarageCaseHeaderDraft } from "@/v2/core/cases-garage";
import { caseDetail } from "@/v2/core/cases-garage/components/garage-case-quote/mocks/garageQuote.fixture";
import { CasesGarageCreateSidePanel } from "./CasesGarageCreateSidePanel";

const client = new QueryClient();

const meta: Meta<typeof CasesGarageCreateSidePanel> = {
  title: "Modules/CasesGarage/CasesGarageCreateSidePanel",
  component: CasesGarageCreateSidePanel,
  decorators: [
    (Story) => (
      <QueryClientProvider client={client}>
        <div className="max-w-sm">
          <Story />
        </div>
      </QueryClientProvider>
    ),
  ],
  args: {
    record: caseDetail({ origin: "NATIVE" }),
    caseCode: "",
    onCaseCodeChange: () => {},
    headerDraft: createEmptyGarageCaseHeaderDraft(),
    onHeaderChange: () => {},
    configDraft: {
      categoryId: null,
      excludeFromReports: false,
      excludeFromDebt: false,
      internalNotes: "",
      attributes: {},
    },
    onConfigChange: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof CasesGarageCreateSidePanel>;

export const Default: Story = {};
