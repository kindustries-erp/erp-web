import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../../../test/attendance.story";
import { sampleGrid } from "../../../test/attendance.data";
import { AttendanceMemberList } from "./AttendanceMemberList";

const meta: Meta<typeof AttendanceMemberList> = {
  title: "V2/Core/Attendance/AttendanceMemberList",
  component: AttendanceMemberList,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AttendanceMemberList>;

export const Default: Story = {
  args: {
    grid: sampleGrid(),
    editable: true,
    saving: false,
    onSaveCell: () => undefined,
  },
};
