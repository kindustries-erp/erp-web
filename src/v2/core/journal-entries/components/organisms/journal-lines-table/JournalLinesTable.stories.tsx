import type { Meta, StoryObj } from "@storybook/react";
import { JournalLinesTable } from "./JournalLinesTable";

const base = { invoiceFlag: 1, branchId: "b1" };
const meta: Meta<typeof JournalLinesTable> = {
  title: "V2/Core/JournalEntries/JournalLinesTable",
  component: JournalLinesTable,
  args: {
    t: (key: string, fallback?: string) => fallback ?? key,
    branchNames: new Map([["b1", "Phổ Quang"]]),
    lines: [
      {
        ...base,
        id: "1",
        accountId: "335011",
        accountCode: "335011",
        accountName: "Chi phí phải trả",
        debit: 500000,
        credit: 0,
        description: "Bỏ số treo chờ hóa đơn",
      },
      {
        ...base,
        id: "2",
        accountId: "1563011",
        accountCode: "1563011",
        accountName: "Phụ tùng",
        debit: 0,
        credit: 500000,
        description: null,
      },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof JournalLinesTable>;

export const Default: Story = {};
export const DangChonTaiKhoan: Story = { args: { activeAccountId: "335011" } };
