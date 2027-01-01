import type { Meta, StoryObj } from "@storybook/react";
import { NumberFilterOperator } from "@/v2/shared/types/v2-table";
import { ReconciliationFilterBar } from "./ReconciliationFilterBar";

const meta: Meta<typeof ReconciliationFilterBar> = {
  title: "V2/Core/Reconciliation/ReconciliationFilterBar",
  component: ReconciliationFilterBar,
  args: {
    columns: [
      { key: "party", header: "Đối tượng", width: 1, format: "text" },
      { key: "amount", header: "Số tiền", width: 1, format: "money" },
    ],
    hiddenKeys: ["amount"],
    filters: {
      party: { values: ["Khách A", "Khách B"] },
      amount: {
        operator: {
          operator: NumberFilterOperator.GREATER_THAN_OR_EQUAL,
          value: "1000000",
        },
      },
    },
    shown: 12,
    total: 340,
    onRemove: () => undefined,
    onClear: () => undefined,
  },
};
export default meta;

export const Default: StoryObj<typeof ReconciliationFilterBar> = {};
