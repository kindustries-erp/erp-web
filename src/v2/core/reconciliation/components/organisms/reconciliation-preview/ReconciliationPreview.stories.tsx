import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationPreview } from "./ReconciliationPreview";

const meta: Meta<typeof ReconciliationPreview> = {
  title: "V2/Core/Reconciliation/ReconciliationPreview",
  component: ReconciliationPreview,
  args: {
    applying: false,
    selected: ["c1"],
    onSelectionChange: () => {},
    confirming: false,
    onConfirmingChange: () => {},
    onApply: async () => true,
    preview: {
      batchId: "b1",
      errors: [{ rowNumber: 4, message: 'Cột "Thu" bị sửa' }],
      changes: [
        {
          id: "c1",
          kind: "LINK_ADD",
          entityCode: "BNK-1",
          linkCode: "C26T-1",
          field: null,
          before: "0.00",
          after: "1000.00",
          current: "0.00",
          beforeLabel: null,
          afterLabel: null,
          currentLabel: null,
          conflict: false,
        },
        {
          id: "c2",
          kind: "FIELD",
          entityCode: "BNK-1",
          linkCode: null,
          field: "note",
          before: "cũ",
          after: "mới",
          current: "người khác sửa",
          beforeLabel: "cũ",
          afterLabel: "mới",
          currentLabel: "người khác sửa",
          conflict: true,
        },
      ],
    },
  },
};
export default meta;

type Story = StoryObj<typeof ReconciliationPreview>;

export const Default: Story = {};
export const NoChange: Story = {
  args: { preview: { batchId: "b2", errors: [], changes: [] } },
};
