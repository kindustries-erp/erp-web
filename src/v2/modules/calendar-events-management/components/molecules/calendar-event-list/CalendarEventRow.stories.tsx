import type { Meta, StoryObj } from "@storybook/react";
import { CalendarEventColorToken } from "../../../types/calendarEvent.type";
import { CalendarEventRow } from "./CalendarEventRow";

const meta: Meta<typeof CalendarEventRow> = {
  title: "Modules/CalendarEvents/Molecules/CalendarEventRow",
  component: CalendarEventRow,
};
export default meta;

type Story = StoryObj<typeof CalendarEventRow>;

export const Default: Story = {
  args: {
    event: {
      id: "evt-1",
      title: "Họp giao ban đầu tuần",
      description: "Tổng hợp kế hoạch tuần",
      startAt: "2026-12-02T09:00:00.000Z",
      endAt: "2026-12-02T10:00:00.000Z",
      isAllDay: false,
      colorToken: CalendarEventColorToken.TEAL,
      isCompleted: false,
      createdBy: "u-1",
      createdByName: "admin@liouni.com",
      createdAt: "2026-12-02T06:00:00.000Z",
      updatedAt: "2026-12-02T06:00:00.000Z",
      attachmentCount: 2,
    },
    canUpdate: true,
    canDelete: true,
    onSelect: () => undefined,
    onEdit: () => undefined,
    onToggleComplete: () => undefined,
    onDelete: () => undefined,
  },
};
