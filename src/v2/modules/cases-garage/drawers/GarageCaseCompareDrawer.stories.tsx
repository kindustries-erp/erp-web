import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GarageCaseCompareDrawer } from "./GarageCaseCompareDrawer";

const storyQueryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const meta: Meta<typeof GarageCaseCompareDrawer> = {
  title: "Modules/CasesGarage/GarageCaseCompareDrawer",
  component: GarageCaseCompareDrawer,
  decorators: [
    (Story) => (
      <QueryClientProvider client={storyQueryClient}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    caseIds: ["case-1", "case-2", "case-3"],
    onClose: () => {},
    onOpenDetail: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof GarageCaseCompareDrawer>;

export const Default: Story = {};
