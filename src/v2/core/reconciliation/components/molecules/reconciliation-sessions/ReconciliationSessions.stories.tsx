import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationSessions } from "./ReconciliationSessions";

const meta: Meta<typeof ReconciliationSessions> = {
  title: "V2/Core/Reconciliation/ReconciliationSessions",
  component: ReconciliationSessions,
  args: {
    isError: false,
    onRetry: () => undefined,
    items: [
      {
        id: "s1",
        title: "Tháng 07/2026",
        filled: 5,
        savedAt: "2027-01-01T02:00:00Z",
        onOpen: () => undefined,
      },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof ReconciliationSessions>;

export const Default: Story = {};
export const Empty: Story = { args: { items: [] } };
export const LoadError: Story = { args: { items: undefined, isError: true } };
