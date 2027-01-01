import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../../../test/attendance.story";
import { PERIOD } from "../../../test/attendance.data";
import { AttendanceSheetPanel } from "./AttendanceSheetPanel";

const meta: Meta<typeof AttendanceSheetPanel> = {
  title: "V2/Core/Attendance/AttendanceSheetPanel",
  component: AttendanceSheetPanel,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof AttendanceSheetPanel>;

export const Default: Story = {
  args: { period: PERIOD, branchId: "dt", canUpdate: true, canApprove: true },
};
