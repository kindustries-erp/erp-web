import type { Meta, StoryObj } from "@storybook/react";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayItemsEditor } from "./PayItemsEditor";

const meta: Meta<typeof PayItemsEditor> = {
  title: "V2/Core/Payroll/PayItemsEditor",
  component: PayItemsEditor,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayItemsEditor>;

export const Default: Story = {
  args: {
    value: { BONUS: { amount: 500000, note: "" } },
    onChange: () => undefined,
  },
};
