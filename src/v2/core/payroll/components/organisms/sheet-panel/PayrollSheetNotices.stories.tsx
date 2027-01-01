import type { Meta, StoryObj } from "@storybook/react";
import { sampleLine, sampleSheet } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayrollSheetNotices } from "./PayrollSheetNotices";

const meta: Meta<typeof PayrollSheetNotices> = {
  title: "V2/Core/Payroll/PayrollSheetNotices",
  component: PayrollSheetNotices,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollSheetNotices>;

export const Default: Story = {
  args: {
    sheet: sampleSheet({
      blockers: ["Bảng công Đào Trí tháng 01/2027 chưa chốt"],
      missing: [sampleLine()],
    }),
  },
};
