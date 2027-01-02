import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationGuide } from "./ReconciliationGuide";

const meta: Meta<typeof ReconciliationGuide> = {
  title: "Core/Reconciliation/ReconciliationGuide",
  component: ReconciliationGuide,
  args: {
    sheetLabel: "Theo sao kê",
    topics: [],
    columns: [
      { key: "code", header: "Mã", width: 90, format: "text" },
      {
        key: "invoice",
        header: "Hóa đơn",
        width: 90,
        format: "text",
        tone: "fill",
        hint: "Chọn hóa đơn mà khoản tiền này trả cho.",
      },
      {
        key: "memo",
        header: "Ghi chú riêng",
        width: 90,
        format: "text",
        tone: "fill",
        hint: "Ghi chú của riêng anh chị.",
        draftOnly: true,
      },
    ],
  },
};
export default meta;

export const Default: StoryObj<typeof ReconciliationGuide> = {};
