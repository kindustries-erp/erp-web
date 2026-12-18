import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationReviewMessages } from "./ReconciliationReviewMessages";

const meta: Meta<typeof ReconciliationReviewMessages> = {
  title: "V2/Core/Reconciliation/ReconciliationReviewMessages",
  component: ReconciliationReviewMessages,
  args: {
    messages: [
      {
        level: "ERROR",
        text: "Hóa đơn: Không tìm thấy hóa đơn XX 1",
        hint: "Nhập hoặc đồng bộ hóa đơn vào Hóa đơn V2 rồi tải file lên lại",
      },
      {
        level: "WARNING",
        text: 'Mã dòng tiền "BNK-404" không tồn tại. Phiếu sẽ tạo mà không gắn sao kê',
        hint: "Kiểm tra mã trên Sổ dòng tiền",
      },
      { level: "INFO", text: "Gắn hóa đơn K26 7", hint: null },
    ],
  },
};
export default meta;

type Story = StoryObj<typeof ReconciliationReviewMessages>;

export const Full: Story = {};
export const Compact: Story = { args: { compact: true } };
