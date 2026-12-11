import type { Meta, StoryObj } from "@storybook/react";
import "../../cashflowManagement.locale";
import { CashflowLabelEditor } from "./CashflowManagementDrawer.labels";
import {
  cashflowBranchFixture,
  cashflowDetailFixture,
  withCashflowCache,
} from "./cashflowManagementDrawer.fixtures";

const meta: Meta<typeof CashflowLabelEditor> = {
  title: "V2/Modules/CashflowManagement/LabelEditor",
  component: CashflowLabelEditor,
  args: {
    record: cashflowDetailFixture,
    branchOptions: cashflowBranchFixture,
    onDirtyChange: () => {},
    onDone: () => {},
  },
  decorators: [withCashflowCache],
};
export default meta;
type Story = StoryObj<typeof CashflowLabelEditor>;

export const Default: Story = {};
