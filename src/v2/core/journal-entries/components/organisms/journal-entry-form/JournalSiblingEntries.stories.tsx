import type { Meta, StoryObj } from "@storybook/react";
import { JournalSiblingEntries } from "./JournalSiblingEntries";

const meta: Meta<typeof JournalSiblingEntries> = {
  title: "V2/Core/JournalEntries/JournalSiblingEntries",
  component: JournalSiblingEntries,
  args: {
    t: (key: string, fallback?: string) => fallback ?? key,
    onOpenEntry: () => undefined,
  },
};
export default meta;

type Story = StoryObj<typeof JournalSiblingEntries>;

const sibling = {
  id: "e0",
  entryNo: null,
  status: "PENDING" as const,
  invoiceFlag: 0,
  totalAmount: 300000,
};

export const CaHaiChoDuyet: Story = {
  args: { entry: { status: "PENDING", siblings: [sibling] } },
};
export const BenKiaChuaDuyet: Story = {
  args: { entry: { status: "POSTED", siblings: [sibling] } },
};
