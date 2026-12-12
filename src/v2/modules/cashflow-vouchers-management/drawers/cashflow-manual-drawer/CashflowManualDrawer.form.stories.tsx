import type { Meta, StoryObj } from "@storybook/react";
import "../../cashflowManagement.locale";
import {
  cashflowBranchFixture,
  withCashflowCache,
} from "../cashflow-management-drawer/cashflowManagementDrawer.fixtures";
import { CashflowManualFormSections } from "./CashflowManualDrawer.form";
import { emptyCashflowManualForm } from "./CashflowManualDrawer.helper";

const meta: Meta<typeof CashflowManualFormSections> = {
  title: "V2/Modules/CashflowManagement/ManualForm",
  component: CashflowManualFormSections,
  args: {
    sourceType: "BANK",
    form: emptyCashflowManualForm("2026-12-10T10:30", "acc1"),
    accountOptions: [{ value: "acc1", label: "BIDV 1234 · Công ty A" }],
    branchOptions: cashflowBranchFixture,
    errorField: null,
    onChange: () => {},
  },
  decorators: [withCashflowCache],
};
export default meta;
type Story = StoryObj<typeof CashflowManualFormSections>;

export const Bank: Story = {};
export const Cash: Story = {
  args: {
    sourceType: "CASH",
    accountOptions: [{ value: "acc1", label: "Quỹ tiền mặt chính" }],
  },
};
export const WithErrors: Story = {
  args: {
    form: emptyCashflowManualForm("", null),
    errorField: "accountId",
  },
};
