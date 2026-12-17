import type { Meta, StoryObj } from "@storybook/react";
import { emptyEmployeeForm } from "../../../domain/employee";
import "../../../employees.locale";
import { EmployeeBankSection } from "./EmployeeBankSection";

const t = (_key: string, fallback?: string) => fallback ?? _key;

const meta: Meta<typeof EmployeeBankSection> = {
  title: "Core/Employees/EmployeeBankSection",
  component: EmployeeBankSection,
  tags: ["autodocs"],
  args: {
    form: {
      ...emptyEmployeeForm(),
      fullName: "Nguyễn Văn Đức",
      bankId: "bk",
      bankAccountNumber: "0071000123456",
      bankAccountName: "NGUYEN VAN DUC",
      bankBranch: "CN Tân Bình",
    },
    viewing: false,
    creating: false,
    error: null,
    branchOptions: [],
    branchLoading: false,
    bankOptions: [
      {
        value: "bk",
        label: "VCB · Vietcombank",
        description: "Ngân hàng TMCP Ngoại thương Việt Nam",
      },
      {
        value: "mb",
        label: "MB · MBBank",
        description: "Ngân hàng TMCP Quân đội",
      },
    ],
    t,
    setField: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof EmployeeBankSection>;

export const Sua: Story = {};
export const Xem: Story = { args: { viewing: true } };
export const LoiThieuNganHang: Story = {
  args: {
    error: "bankRequired",
    form: { ...emptyEmployeeForm(), bankAccountNumber: "0071000" },
  },
};
