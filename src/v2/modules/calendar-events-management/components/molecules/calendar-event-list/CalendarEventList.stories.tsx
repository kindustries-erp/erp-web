import type { Meta, StoryObj } from "@storybook/react";
import { CalendarEventColorToken } from "../../../types/calendarEvent.type";
import { CalendarEventList } from "./CalendarEventList";

const meta: Meta<typeof CalendarEventList> = {
  title: "Modules/CalendarEvents/CalendarEventList",
  component: CalendarEventList,
};
export default meta;

type Story = StoryObj<typeof CalendarEventList>;

export const Default: Story = {
  args: {
    selectedDate: new Date("2026-12-02T09:00:00Z"),
    canCreate: true,
    canUpdate: true,
    canDelete: true,
    events: [
      {
        id: "1",
        createdBy: "u1",
        createdByName: "Admin",
        title: "Họp giao ban toàn công ty",
        description: "Phòng họp tầng 3",
        startAt: "2026-12-02T02:00:00.000Z",
        endAt: "2026-12-02T03:30:00.000Z",
        isAllDay: false,
        colorToken: CalendarEventColorToken.TEAL,
        isCompleted: false,
        attachmentCount: 2,
        createdAt: "2026-12-01T00:00:00.000Z",
        updatedAt: "2026-12-01T00:00:00.000Z",
      },
    ],
    onCreateClick: () => {},
    onSelectEvent: () => {},
    onEditEvent: () => {},
    onToggleComplete: () => {},
    onDeleteEvent: () => {},
  },
};
