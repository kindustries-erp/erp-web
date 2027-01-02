import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../../../test/attendance.story";
import { StandardDaysField } from "./StandardDaysField";

const meta: Meta<typeof StandardDaysField> = {
  title: "V2/Core/Attendance/StandardDaysField",
  component: StandardDaysField,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof StandardDaysField>;

export const Default: Story = {
  args: {
    value: 26,
    calendarDays: 26,
    editable: true,
    saving: false,
    onSave: () => undefined,
  },
};
