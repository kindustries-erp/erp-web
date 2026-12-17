import type { Meta, StoryObj } from "@storybook/react";
import { CalendarEventColorToken } from "../../../types/calendarEvent.type";
import { CalendarEventDetail } from "./CalendarEventDetail";

const meta: Meta<typeof CalendarEventDetail> = {
  title: "Modules/CalendarEvents/CalendarEventDetail",
  component: CalendarEventDetail,
};
export default meta;

type Story = StoryObj<typeof CalendarEventDetail>;

export const Default: Story = {
  args: {
    canUpdate: true,
    canDelete: true,
    event: {
      id: "evt-demo-1",
      createdBy: "u1",
      createdByName: "Admin",
      title: "Họp kế hoạch tháng 12",
      description: "Chuẩn bị báo cáo doanh số & tồn kho.",
      startAt: "2026-12-02T02:00:00.000Z",
      endAt: "2026-12-02T03:00:00.000Z",
      isAllDay: false,
      colorToken: CalendarEventColorToken.TEAL,
      isCompleted: false,
      attachmentCount: 0,
      createdAt: "2026-12-01T00:00:00.000Z",
      updatedAt: "2026-12-01T00:00:00.000Z",
    },
    onBack: () => {},
    onEdit: () => {},
    onDelete: () => {},
  },
};
