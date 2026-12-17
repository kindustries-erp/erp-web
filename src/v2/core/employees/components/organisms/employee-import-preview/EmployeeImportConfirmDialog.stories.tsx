import type { Meta, StoryObj } from "@storybook/react";
import "../../../employees.locale";
import { EmployeeImportConfirmDialog } from "./EmployeeImportConfirmDialog";

const t = (_key: string, fallback?: string) => fallback ?? _key;
const noop = () => undefined;

const meta: Meta<typeof EmployeeImportConfirmDialog> = {
  title: "Core/Employees/EmployeeImportConfirmDialog",
  component: EmployeeImportConfirmDialog,
  tags: ["autodocs"],
  args: {
    t,
    state: {
      confirmOpen: true,
      confirmMessage: "Tạo mới 120 và cập nhật 8 nhân viên?",
      submitting: false,
      confirmSubmit: noop,
      cancelSubmit: noop,
    },
  },
};

export default meta;
type Story = StoryObj<typeof EmployeeImportConfirmDialog>;

export const MoHop: Story = {};
export const DangGhi: Story = {
  args: {
    state: {
      confirmOpen: true,
      confirmMessage: "Tạo mới 120 và cập nhật 8 nhân viên?",
      submitting: true,
      confirmSubmit: noop,
      cancelSubmit: noop,
    },
  },
};
