import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../../../test/attendance.story";
import { sampleGrid } from "../../../test/attendance.data";
import { AttendanceGridTable } from "./AttendanceGridTable";

const meta: Meta<typeof AttendanceGridTable> = {
  title: "V2/Core/Attendance/AttendanceGridTable",
  component: AttendanceGridTable,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AttendanceGridTable>;

export const Default: Story = {
  args: {
    grid: sampleGrid(),
    editable: true,
    saving: false,
    onSaveCell: () => undefined,
  },
};
