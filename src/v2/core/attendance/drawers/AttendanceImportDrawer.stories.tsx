import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../test/attendance.story";
import { AttendanceImportDrawer } from "./AttendanceImportDrawer";

const meta: Meta<typeof AttendanceImportDrawer> = {
  title: "V2/Core/Attendance/AttendanceImportDrawer",
  component: AttendanceImportDrawer,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AttendanceImportDrawer>;

export const Default: Story = {
  args: {
    period: "2027-01",
    branch: { id: "dt", code: "ĐT", name: "Đào Trí" },
    onClose: () => undefined,
  },
};
