import type { Meta, StoryObj } from "@storybook/react";
import { EmployeeImportEditCell } from "./EmployeeImportEditCell";

const meta: Meta<typeof EmployeeImportEditCell> = {
  title: "Core/Employees/EmployeeImportEditCell",
  component: EmployeeImportEditCell,
  tags: ["autodocs"],
  args: {
    fieldKey: "phone",
    value: "0901 234 56",
    edited: false,
    branchOptions: [
      { value: "ĐT", label: "ĐT · Đào Trí" },
      { value: "LVL", label: "LVL · Lê Văn Lương" },
    ],
    bankOptions: [
      { value: "VCB", label: "VCB · Vietcombank" },
      { value: "MB", label: "MB · MB Bank" },
    ],
    catalogOptions: {
      department: [{ value: "KT", label: "Kế toán" }],
    },
    emptyLabel: "Để trống",
    onCommit: () => undefined,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof EmployeeImportEditCell>;

export const NhapText: Story = {};
export const DaSua: Story = { args: { value: "0901234567", edited: true } };
export const NgayThang: Story = {
  args: { fieldKey: "birthDate", value: "31/02/1990" },
};
export const GioiTinh: Story = { args: { fieldKey: "gender", value: "" } };
export const NhieuChiNhanh: Story = {
  args: { fieldKey: "branchCode", value: "LVL/ĐT" },
};
export const NganHang: Story = { args: { fieldKey: "bankName", value: "" } };
export const DanhMuc: Story = { args: { fieldKey: "department", value: "" } };
export const BiKhoa: Story = { args: { disabled: true } };
