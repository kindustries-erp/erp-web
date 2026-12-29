import type { Meta, StoryObj } from "@storybook/react";
import { JournalTDiagram } from "./JournalTDiagram";

const line = (
  accountCode: string,
  accountName: string,
  debit: number,
  credit: number,
) => ({ accountId: accountCode, accountCode, accountName, debit, credit });

const withInvoice = {
  id: "e1",
  status: "PENDING" as const,
  invoiceFlag: 1,
  lines: [
    line("335011", "Chi phí phải trả", 500000, 0),
    line("1563011", "Phụ tùng", 0, 300000),
    line("1388011", "Phải thu khác", 0, 200000),
  ],
};
const noInvoice = {
  id: "e0",
  status: "PENDING" as const,
  invoiceFlag: 0,
  lines: [
    line("1563010", "Phụ tùng", 300000, 0),
    line("1388010", "Phải thu khác", 200000, 0),
    line("331010", "Phải trả người bán", 0, 500000),
  ],
};

const meta: Meta<typeof JournalTDiagram> = {
  title: "V2/Core/JournalEntries/JournalTDiagram",
  component: JournalTDiagram,
  args: {
    current: withInvoice,
    t: (key: string, fallback?: string) => fallback ?? key,
    onOpenEntry: () => undefined,
  },
};
export default meta;
type Story = StoryObj<typeof JournalTDiagram>;

export const MotSo: Story = {};
export const HaiSo: Story = { args: { pair: [noInvoice] } };
