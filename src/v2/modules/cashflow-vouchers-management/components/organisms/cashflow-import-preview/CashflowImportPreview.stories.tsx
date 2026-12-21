import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflowManagement.locale";
import { CashflowImportPreview } from "./CashflowImportPreview";
import { previewFixture } from "./CashflowImportPreview.fixtures";

const base = previewFixture();

const meta: Meta<typeof CashflowImportPreview> = {
  title: "V2/Modules/CashflowManagement/ImportPreview",
  component: CashflowImportPreview,
  args: { preview: base, included: new Set<string>(), onToggle: () => {} },
};
export default meta;
type Story = StoryObj<typeof CashflowImportPreview>;

export const Default: Story = {};
export const SuspectIncluded: Story = {
  args: { included: new Set(["REF_3"]) },
};
export const WithErrors: Story = {
  args: {
    preview: previewFixture({
      issues: [
        {
          fileIndex: 0,
          row: 7,
          column: "Tiền vào",
          message: "Điền đúng một trong hai cột",
          severity: "error",
        },
      ],
      summary: { ...base.summary, errorCount: 1 },
      balanceCheck: {
        breaks: [{ fileIndex: 0, row: 9, expected: 1000, actual: 900 }],
        fileClosing: 900,
        closingAt: "2026-12-01T09:00:00.000Z",
        computedClosing: null,
      },
    }),
  },
};
