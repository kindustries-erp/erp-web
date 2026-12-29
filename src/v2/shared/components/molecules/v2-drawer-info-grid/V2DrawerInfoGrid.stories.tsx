import type { Meta, StoryObj } from "@storybook/react";
import { V2DrawerInfoGrid } from "./V2DrawerInfoGrid";

const meta: Meta<typeof V2DrawerInfoGrid> = {
  title: "Components/Molecules/V2DrawerInfoGrid",
  component: V2DrawerInfoGrid,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof V2DrawerInfoGrid>;

export const PurchaseOrder: Story = {
  args: {
    rows: [
      { key: "date", label: "Ngày đơn", value: "25/12/2026" },
      { key: "expected", label: "Ngày dự kiến nhận", value: "—" },
      {
        key: "request",
        label: "Từ đề nghị mua",
        value: "GDNM-20261225-073",
        copyable: true,
      },
      { key: "invoice", label: "Số hóa đơn NCC", value: "—" },
      {
        key: "supplier",
        label: "Nhà cung cấp",
        value: "CÔNG TY TNHH PHỤ TÙNG MẪU",
      },
      { key: "branch", label: "Chi nhánh", value: "Phổ Quang" },
      {
        key: "remarks",
        label: "Ghi chú",
        value: "Giao buổi sáng, gọi trước 30 phút",
        className: "col-span-2",
      },
    ],
  },
};
