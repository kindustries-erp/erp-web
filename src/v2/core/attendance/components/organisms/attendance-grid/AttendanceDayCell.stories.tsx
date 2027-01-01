import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../../../test/attendance.story";
import { PERIOD, sampleGrid } from "../../../test/attendance.data";
import { AttendanceDayCell } from "./AttendanceDayCell";

const member = sampleGrid().members[0];

const meta: Meta<typeof AttendanceDayCell> = {
  title: "V2/Core/Attendance/AttendanceDayCell",
  component: AttendanceDayCell,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AttendanceDayCell>;

export const Default: Story = {
  args: {
    period: PERIOD,
    day: member.cells[0].day,
    member,
    cell: member.cells[0],
    editable: true,
  },
};

export const Blank: Story = { args: { ...Default.args, cell: undefined } };

export const Elsewhere: Story = {
  args: {
    ...Default.args,
    cell: { ...member.cells[0], elsewhere: "LVL · Lê Văn Lương" },
  },
};
