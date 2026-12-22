import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../journalEntries.locale";
import type { JournalEntryLine } from "../../../domain/journalEntry";
import { JournalLineDimensions } from "./JournalLineDimensions";

const line = (patch: Partial<JournalEntryLine>): JournalEntryLine => ({
  id: "l1",
  accountId: "a1",
  accountCode: "1561011",
  accountName: "Hàng hóa",
  branchId: "b1",
  invoiceFlag: 1,
  debit: 1_000_000,
  credit: 0,
  description: null,
  ...patch,
});

function DimensionsStory({ lines }: { lines: JournalEntryLine[] }) {
  const { t } = useV2Translation();
  return (
    <div className="w-[32rem]">
      <JournalLineDimensions
        lines={lines}
        branchNames={new Map([["b1", "PQ"]])}
        t={t}
      />
    </div>
  );
}

const meta: Meta<typeof DimensionsStory> = {
  title: "Core/JournalEntries/JournalLineDimensions",
  component: DimensionsStory,
};

export default meta;
type Story = StoryObj<typeof DimensionsStory>;

export const WithInvoice: Story = {
  args: {
    lines: [
      line({}),
      line({ id: "l2", accountCode: "3311011", debit: 0, credit: 1_000_000 }),
    ],
  },
};

export const MissingDimensions: Story = {
  args: {
    lines: [
      line({ invoiceFlag: 0 }),
      line({ id: "l2", accountCode: "131", branchId: null, invoiceFlag: 0 }),
      line({ id: "l3", accountCode: "511", invoiceFlag: null }),
    ],
  },
};
