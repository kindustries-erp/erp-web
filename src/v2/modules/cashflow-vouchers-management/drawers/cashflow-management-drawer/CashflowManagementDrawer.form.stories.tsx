import type { Meta, StoryObj } from "@storybook/react";
import "../../cashflowManagement.locale";
import { CashflowLabelForm } from "./CashflowManagementDrawer.form";
import { toCashflowLabelDraft } from "./CashflowManagementDrawer.form.hook";
import {
  cashflowBranchFixture,
  cashflowDetailFixture,
  withCashflowCache,
} from "./cashflowManagementDrawer.fixtures";

const meta: Meta<typeof CashflowLabelForm> = {
  title: "V2/Modules/CashflowManagement/LabelForm",
  component: CashflowLabelForm,
  args: {
    draft: toCashflowLabelDraft(cashflowDetailFixture),
    onChange: () => {},
    voucherType: "PAYMENT",
    branchOptions: cashflowBranchFixture,
  },
  decorators: [withCashflowCache],
};
export default meta;
type Story = StoryObj<typeof CashflowLabelForm>;

export const Filled: Story = {};
export const Empty: Story = {
  args: {
    draft: {
      note: "",
      partner: null,
      partnerLabel: null,
      branchIds: [],
      classification: null,
      purpose: null,
      invoiceStatus: null,
    },
  },
};
