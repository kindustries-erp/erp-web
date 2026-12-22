import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationHistory } from "./ReconciliationHistory";

const meta: Meta<typeof ReconciliationHistory> = {
  title: "V2/Core/Reconciliation/ReconciliationHistory",
  component: ReconciliationHistory,
  args: {
    loading: false,
    canRevert: true,
    reverting: false,
    onPageChange: () => undefined,
    onDownload: () => undefined,
    onPreviewRevert: async () => ({ revertable: [], skipped: [] }),
    onRevert: async () => true,
    onDiscard: async () => true,
    onDownloadResult: () => undefined,
    data: {
      pagination: { page: 1, totalPages: 2, total: 30 },
      items: [
        {
          id: "b1",
          kind: "UPLOAD",
          status: "APPLIED",
          dateFrom: "2026-01-01",
          dateTo: "2026-01-31",
          fileName: "doi-chieu-bank.xlsx",
          changeCount: 3,
          appliedCount: 2,
          hasResultFile: true,
          actorName: "Kế toán A",
          createdAt: "2026-02-01T08:00:00Z",
        },
        {
          id: "b2",
          kind: "UPLOAD",
          status: "DISCARDED",
          dateFrom: "2026-01-01",
          dateTo: "2026-01-31",
          fileName: "doi-chieu-bank-cu.xlsx",
          changeCount: 4,
          actorName: "Kế toán A",
          createdAt: "2026-01-31T08:00:00Z",
        },
      ],
    },
  },
};
export default meta;

type Story = StoryObj<typeof ReconciliationHistory>;

export const Default: Story = {};
export const Empty: Story = {
  args: {
    data: { items: [], pagination: { page: 1, totalPages: 0, total: 0 } },
  },
};
