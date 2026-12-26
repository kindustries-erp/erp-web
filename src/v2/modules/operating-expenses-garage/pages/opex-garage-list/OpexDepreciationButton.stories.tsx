import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../opexGarage.locale";
import { OpexDepreciationButton } from "./OpexDepreciationButton";

const meta: Meta<typeof OpexDepreciationButton> = {
  title: "V2/Modules/OperatingExpensesGarage/OpexDepreciationButton",
  component: OpexDepreciationButton,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof OpexDepreciationButton>;

export const Default: Story = {};
