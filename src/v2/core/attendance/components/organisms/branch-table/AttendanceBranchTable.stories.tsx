import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../../../test/attendance.story";
import { sampleOverview } from "../../../test/attendance.data";
import { AttendanceBranchTable } from "./AttendanceBranchTable";

const meta: Meta<typeof AttendanceBranchTable> = {
  title: "V2/Core/Attendance/AttendanceBranchTable",
  component: AttendanceBranchTable,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AttendanceBranchTable>;

export const Default: Story = {
  args: {
    rows: sampleOverview().branches,
    loading: false,
    onOpen: () => undefined,
  },
};
