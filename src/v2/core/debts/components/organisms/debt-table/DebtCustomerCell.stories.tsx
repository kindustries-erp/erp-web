import type { Meta, StoryObj } from "@storybook/react";
import { DebtCustomerCell } from "./DebtCustomerCell";

const t = (_key: string, fb?: string) => fb ?? "";

const meta: Meta<typeof DebtCustomerCell> = {
  title: "Core/Debts/DebtCustomerCell",
  component: DebtCustomerCell,
};

export default meta;

type Story = StoryObj<typeof DebtCustomerCell>;

export const MainAccount: Story = {
  args: {
    t,
    name: "Nguyễn Văn A",
    code: "KH001",
    accountKey: "MAIN",
  },
};

export const OtherAccountWithDetail: Story = {
  args: {
    t,
    name: "Công ty TNHH B",
    code: "KH002",
    accountKey: "OJ",
    onDetailClick: () => undefined,
  },
};
