import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../../../test/attendance.story";
import { PERIOD, sampleGrid } from "../../../test/attendance.data";
import { AttendanceGridRow } from "./AttendanceGridRow";

const member = sampleGrid().members[0];

const meta: Meta<typeof AttendanceGridRow> = {
  title: "V2/Core/Attendance/AttendanceGridRow",
  component: AttendanceGridRow,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <table>
          <tbody>
            <Story />
          </tbody>
        </table>
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AttendanceGridRow>;

export const Default: Story = {
  args: {
    period: PERIOD,
    days: 31,
    member,
    editable: true,
    saving: false,
    activeDay: null,
    onActivate: () => undefined,
    onSave: () => undefined,
  },
};
