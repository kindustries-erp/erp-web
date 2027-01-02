import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "@/v2/core/attendance/test/attendance.story";
import { sampleOverview } from "@/v2/core/attendance/test/attendance.data";
import { useAttendanceText } from "@/v2/core/attendance";
import type { AttendancePageState } from "./AttendancePage.hook";
import { AttendanceOverview } from "./AttendanceOverview";

function OverviewDemo({ unassigned }: { unassigned: number }) {
  const a = useAttendanceText();
  const data = { ...sampleOverview(), unassigned };
  const state = {
    a,
    overview: { data, isFetching: false },
    branches: data.branches,
    openSheet: () => undefined,
  } as unknown as AttendancePageState;
  return <AttendanceOverview state={state} />;
}

const meta: Meta<typeof OverviewDemo> = {
  title: "V2/Modules/AttendanceManagement/AttendanceOverview",
  component: OverviewDemo,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof OverviewDemo>;

export const Default: Story = { args: { unassigned: 3 } };

export const AllAssigned: Story = { args: { unassigned: 0 } };
