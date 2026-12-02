import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CalendarEventDetailDrawerById } from "./CalendarEventDetailDrawerById";

const meta: Meta<typeof CalendarEventDetailDrawerById> = {
  title: "V2/Modules/CalendarEvents/CalendarEventDetailDrawerById",
  component: CalendarEventDetailDrawerById,
  decorators: [
    (Story) => (
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof CalendarEventDetailDrawerById>;

export const Default: Story = {
  args: {
    eventId: "evt-1",
    open: true,
    onClose: () => undefined,
  },
};
