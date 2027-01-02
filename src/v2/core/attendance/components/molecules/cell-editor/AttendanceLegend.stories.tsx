import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../../../test/attendance.story";
import { AttendanceLegend } from "./AttendanceLegend";

const meta: Meta<typeof AttendanceLegend> = {
  title: "V2/Core/Attendance/AttendanceLegend",
  component: AttendanceLegend,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AttendanceLegend>;

export const Default: Story = { args: {} };
