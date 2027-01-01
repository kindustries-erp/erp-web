import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../../../test/attendance.story";
import { AttendanceCellEditor } from "./AttendanceCellEditor";

const meta: Meta<typeof AttendanceCellEditor> = {
  title: "V2/Core/Attendance/AttendanceCellEditor",
  component: AttendanceCellEditor,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AttendanceCellEditor>;

export const Default: Story = {
  args: {
    cell: { day: 2, code: "X", overtimeHours: 2 },
    onSave: () => undefined,
  },
};
