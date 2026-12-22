import type { Meta, StoryObj } from "@storybook/react";
import { JournalSourceLink } from "./JournalSourceLink";

const meta: Meta<typeof JournalSourceLink> = {
  title: "V2/Core/JournalEntries/JournalSourceLink",
  component: JournalSourceLink,
  args: { t: (key: string, fallback?: string) => fallback ?? key },
};
export default meta;

type Story = StoryObj<typeof JournalSourceLink>;

export const PhieuXuatKho: Story = {
  args: {
    entry: { sourceType: "STOCK_ISSUE", sourceId: "s1", reference: "PXK-001" },
  },
};
export const NhapTay: Story = {
  args: { entry: { sourceType: "MANUAL", sourceId: null, reference: null } },
};
