import type { Meta, StoryObj } from "@storybook/react";
import { statementLine } from "../../test/statementLink.fixture";
import { GarageCashflowStatementField } from "./GarageCashflowStatementField";
import type { GarageCashflowStatementFieldController } from "./GarageCashflowStatementField.hook";

const noop = () => undefined;
const field = (
  patch: Partial<GarageCashflowStatementFieldController> = {},
): GarageCashflowStatementFieldController => ({
  visible: true,
  line: null,
  hiddenLine: false,
  affectsPosting: false,
  matchCount: 2,
  over: false,
  otherAccount: false,
  voucherRef: { voucherType: "RECEIPT" },
  picking: false,
  openPicker: noop,
  closePicker: noop,
  choose: noop,
  clear: noop,
  dirty: false,
  payload: {},
  ...patch,
});

const meta: Meta<typeof GarageCashflowStatementField> = {
  title: "Modules/GarageCashflow/GarageCashflowStatementField",
  component: GarageCashflowStatementField,
  args: { field: field() },
};
export default meta;
type Story = StoryObj<typeof GarageCashflowStatementField>;

export const Suggested: Story = {};
export const Linked: Story = {
  args: { field: field({ line: statementLine() }) },
};
export const OverAmount: Story = {
  args: {
    field: field({ line: statementLine(), over: true, otherAccount: true }),
  },
};
