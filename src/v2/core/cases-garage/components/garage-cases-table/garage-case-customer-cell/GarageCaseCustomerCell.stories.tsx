import type { Meta, StoryObj } from "@storybook/react";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseCustomerCell } from "./GarageCaseCustomerCell";

const meta: Meta<typeof GarageCaseCustomerCell> = {
  title: "Core/CasesGarage/GarageCaseCustomerCell",
  component: GarageCaseCustomerCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseCustomerCell>;

export const MainAccount: Story = { args: { item: caseItem() } };
export const OtherAccountWithVoucherName: Story = {
  args: {
    item: caseItem({ accountKey: "OJ", voucherCustomerName: "Anh B" }),
  },
};
