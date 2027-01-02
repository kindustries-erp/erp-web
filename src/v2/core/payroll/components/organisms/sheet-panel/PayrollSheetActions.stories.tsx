import type { Meta, StoryObj } from "@storybook/react";
import { PayrollStoryData } from "../../../test/payroll.story";
import { PayrollSheetActions } from "./PayrollSheetActions";

const meta: Meta<typeof PayrollSheetActions> = {
  title: "V2/Core/Payroll/PayrollSheetActions",
  component: PayrollSheetActions,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PayrollSheetActions>;

export const Locked: Story = {
  args: {
    locked: true,
    blocked: false,
    canUpdate: true,
    canApprove: true,
    exporting: false,
    toSend: 0,
    onExport: () => undefined,
    onOpenJournal: () => undefined,
    onOpen: () => undefined,
  },
};

export const Default: Story = {
  args: {
    locked: false,
    blocked: false,
    canUpdate: true,
    canApprove: true,
    exporting: false,
    toSend: 3,
    onExport: () => undefined,
    onOpen: () => undefined,
  },
};
