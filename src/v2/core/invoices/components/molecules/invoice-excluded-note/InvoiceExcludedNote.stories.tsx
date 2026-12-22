import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceExcludedNote } from "./InvoiceExcludedNote";

const meta: Meta<typeof InvoiceExcludedNote> = {
  title: "Core/Invoices/InvoiceExcludedNote",
  component: InvoiceExcludedNote,
  args: { excluded: { count: 43, totalAmount: 720_508_823 } },
};

export default meta;

export const Default: StoryObj<typeof InvoiceExcludedNote> = {};
