import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationReviewRowDetail } from "./ReconciliationReviewRowDetail";

const meta: Meta<typeof ReconciliationReviewRowDetail> = {
  title: "V2/Core/Reconciliation/ReconciliationReviewRowDetail",
  component: ReconciliationReviewRowDetail,
  args: {
    row: {
      id: "RECON:9",
      sheet: "RECON",
      rowNumber: 9,
      status: "WARNING",
      changeIds: ["create:9"],
      cells: { caseCode: "GR-PDV-001", amount: 70, managementCode: "BNK-404" },
      current: null,
      messages: [
        {
          level: "WARNING",
          text: 'Mã dòng tiền "BNK-404" không tồn tại. Phiếu sẽ tạo mà không gắn sao kê',
          hint: "Kiểm tra mã trên Sổ dòng tiền",
        },
      ],
    },
  },
};
export default meta;

type Story = StoryObj<typeof ReconciliationReviewRowDetail>;

export const Warning: Story = {};
export const Empty: Story = { args: { row: null } };
