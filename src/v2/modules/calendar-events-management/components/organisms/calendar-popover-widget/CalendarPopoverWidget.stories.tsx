import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { V2Button } from "@/v2/shared/components/atoms";
import { CalendarPopoverWidget } from "./CalendarPopoverWidget";

const queryClient = new QueryClient();

const meta: Meta<typeof CalendarPopoverWidget> = {
  title: "Modules/CalendarEvents/CalendarPopoverWidget",
  component: CalendarPopoverWidget,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <div className="p-8 flex justify-end items-end min-h-[460px]">
          <Story />
        </div>
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof CalendarPopoverWidget>;

export const Default: Story = {
  args: {
    trigger: <V2Button size="xs">02/12/2026 • 06:30</V2Button>,
  },
};
