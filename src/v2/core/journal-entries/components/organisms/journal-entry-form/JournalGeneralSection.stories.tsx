import type { Meta, StoryObj } from "@storybook/react";
import { toJournalForm, type JournalEntry } from "../../../domain/journalEntry";
import { JournalGeneralSection } from "./JournalGeneralSection";

const entry: JournalEntry = {
  id: "e1",
  entryNo: null,
  sourceType: "MANUAL",
  sourceId: null,
  status: "PENDING",
  origin: "AUTO",
  manuallyEdited: false,
  isStale: false,
  entryDate: "2026-12-25",
  documentDate: null,
  description: "Chốt phiếu nhập không có hóa đơn",
  subjectName: "Nhà cung cấp mẫu",
  reference: null,
  totalAmount: 500000,
  invoiceFlag: 1,
  branchIds: ["b1"],
  warnings: [],
  statusReason: null,
  approvedAt: null,
  lines: [],
};
const meta: Meta<typeof JournalGeneralSection> = {
  title: "V2/Core/JournalEntries/JournalGeneralSection",
  component: JournalGeneralSection,
  args: {
    entry,
    form: toJournalForm(entry),
    viewing: true,
    branchNames: new Map([["b1", "Phổ Quang"]]),
    t: (key: string, fallback?: string) => fallback ?? key,
    setForm: () => undefined,
  },
};
export default meta;
type Story = StoryObj<typeof JournalGeneralSection>;

export const Xem: Story = {};
export const Sua: Story = { args: { viewing: false } };
