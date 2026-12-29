import type { Meta, StoryObj } from "@storybook/react";
import { statementSourceFixture } from "../../test/statementSource.fixture";
import { GarageCashflowStatementNotice } from "./GarageCashflowStatementNotice";

const meta: Meta<typeof GarageCashflowStatementNotice> = {
  title: "Modules/GarageCashflow/GarageCashflowStatementNotice",
  component: GarageCashflowStatementNotice,
  args: { source: statementSourceFixture() },
};
export default meta;
type Story = StoryObj<typeof GarageCashflowStatementNotice>;

export const Default: Story = {};
export const Weak: Story = {
  args: { source: statementSourceFixture({ caution: "weak" }) },
};
export const OtherPlate: Story = {
  args: { source: statementSourceFixture({ caution: "otherPlate" }) },
};
