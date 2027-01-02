import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../../../test/attendance.story";
import { PERIOD, sampleGrid } from "../../../test/attendance.data";
import { AttendanceMemberMonth } from "./AttendanceMemberMonth";

const member = sampleGrid().members[0];

const meta: Meta<typeof AttendanceMemberMonth> = {
  title: "V2/Core/Attendance/AttendanceMemberMonth",
  component: AttendanceMemberMonth,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AttendanceMemberMonth>;

export const Default: Story = {
  args: {
    period: PERIOD,
    days: 31,
    member,
    editable: true,
    saving: false,
    onSave: () => undefined,
  },
};

export const ReadOnly: Story = { args: { ...Default.args, editable: false } };
