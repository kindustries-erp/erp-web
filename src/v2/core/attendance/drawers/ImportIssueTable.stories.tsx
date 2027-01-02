import type { Meta, StoryObj } from "@storybook/react";
import { AttendanceStoryData } from "../test/attendance.story";
import { ImportIssueTable } from "./ImportIssueTable";

const meta: Meta<typeof ImportIssueTable> = {
  title: "V2/Core/Attendance/ImportIssueTable",
  component: ImportIssueTable,
  decorators: [
    (Story) => (
      <AttendanceStoryData>
        <Story />
      </AttendanceStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ImportIssueTable>;

export const Default: Story = {
  args: {
    label: "Lỗi trong file",
    issues: [
      { row: 5, column: "4", message: "Ký hiệu Z không có trong danh sách" },
      { row: 9, message: "Không có nhân viên mã NV-999" },
    ],
  },
};
