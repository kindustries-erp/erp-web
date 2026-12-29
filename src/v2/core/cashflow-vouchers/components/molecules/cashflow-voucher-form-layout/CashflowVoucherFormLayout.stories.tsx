import type { Meta, StoryObj } from "@storybook/react";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { CashflowVoucherFormLayout } from "./CashflowVoucherFormLayout";

const field = (label: string, value: string) => (
  <DrawerField key={label} label={label}>
    <V2Input size="sm" defaultValue={value} aria-label={label} />
  </DrawerField>
);

const meta: Meta<typeof CashflowVoucherFormLayout> = {
  title: "V2/Core/CashflowVouchers/FormLayout",
  component: CashflowVoucherFormLayout,
  args: {
    titles: {
      info: "Thông tin",
      own: "Quản lý",
      attachments: "Đính kèm",
      note: "Ghi chú",
    },
    type: "Thu / Chi",
    main: [
      field("Số tiền", "5.000.000"),
      field("Ngày", "27/12/2026"),
      field("Hình thức", "Chuyển khoản"),
      field("Nội dung", "Thu tiền sửa chữa"),
    ],
    own: field("Chi nhánh", "Chi nhánh mẫu"),
    attachments: "Kéo tệp vào đây",
    note: field("Ghi chú", ""),
  },
};
export default meta;
type Story = StoryObj<typeof CashflowVoucherFormLayout>;

export const Default: Story = {};
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
