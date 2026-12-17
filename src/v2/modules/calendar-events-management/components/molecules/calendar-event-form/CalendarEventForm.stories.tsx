import type { Meta, StoryObj } from "@storybook/react";
import { CalendarEventForm } from "./CalendarEventForm";

const meta: Meta<typeof CalendarEventForm> = {
  title: "Modules/CalendarEvents/CalendarEventForm",
  component: CalendarEventForm,
};
export default meta;

type Story = StoryObj<typeof CalendarEventForm>;

export const Create: Story = {
  args: {
    initialDate: new Date("2026-12-02T09:00:00Z"),
    onCancel: () => {},
    onSubmit: () => {},
  },
};
