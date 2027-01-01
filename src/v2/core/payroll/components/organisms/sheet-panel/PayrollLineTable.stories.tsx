import type { Meta, StoryObj } from "@storybook/react";
import { sampleLine } from "../../../test/payroll.data";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayrollLineTable } from "./PayrollLineTable";

const meta: Meta<typeof PayrollLineTable> = {
  title: "V2/Core/Payroll/PayrollLineTable",
  component: PayrollLineTable,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollLineTable>;

export const Default: Story = {
  args: { lines: [sampleLine()], onOpen: () => undefined },
};
