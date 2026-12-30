import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../garageCases.locale";
import { GarageCaseQuestionChat } from "./GarageCaseQuestionChat";
import { answerCase } from "./garageCaseQuestion.fixtures";

const client = new QueryClient();
const meta: Meta<typeof GarageCaseQuestionChat> = {
  title: "Core/CasesGarage/GarageCaseQuestionChat",
  component: GarageCaseQuestionChat,
  decorators: [
    (Story) => (
      <QueryClientProvider client={client}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    api: { ask: async () => ({ type: "CASE", case: answerCase() }) },
    onOpenCase: () => {},
  },
};
export default meta;
type Story = StoryObj<typeof GarageCaseQuestionChat>;

export const Default: Story = {};
