import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflowManagement.locale";
import type { CashflowImportBatch } from "../../../api/dtos/cashflowImport.dto";
import { CashflowImportHistory } from "./CashflowImportHistory";

const batch: CashflowImportBatch = {
  id: "b1",
  sourceType: "BANK",
  createdCount: 42,
  updatedCount: 3,
  skippedCount: 5,
  dateFrom: "2026-11-01",
  dateTo: "2026-11-30",
  createdAt: "2026-12-01T02:15:00.000Z",
  createdByName: "Nguyễn Văn An",
  rolledBackAt: null,
  rolledBackByName: null,
  files: [{ id: "f1", fileName: "20261130_SAO_KE_BIDV.xlsx" }],
};

const meta: Meta<typeof CashflowImportHistory> = {
  title: "V2/Modules/CashflowManagement/ImportHistory",
  component: CashflowImportHistory,
  args: {
    batches: [
      batch,
      {
        ...batch,
        id: "b2",
        createdByName: null,
        files: [],
        rolledBackAt: "2026-12-02T02:15:00.000Z",
        rolledBackByName: "Trần Thị Bình",
      },
    ],
    loading: false,
    error: false,
    total: 2,
    canRollback: true,
    rolling: false,
    onQueryChange: () => {},
    onRetry: () => {},
    onOpenFile: () => {},
    onRollback: () => {},
  },
};
export default meta;
type Story = StoryObj<typeof CashflowImportHistory>;

export const Default: Story = {};
export const Empty: Story = { args: { batches: [], total: 0 } };
export const ReadOnly: Story = { args: { canRollback: false } };
