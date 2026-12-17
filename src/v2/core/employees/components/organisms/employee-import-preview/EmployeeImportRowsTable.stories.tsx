import type { Meta, StoryObj } from "@storybook/react";
import "../../../employees.locale";
import type { EmployeeImportPreviewRowDto } from "../../../api/dtos/employeeImport.dto";
import { EmployeeImportRowsTable } from "./EmployeeImportRowsTable";

const t = (_key: string, fallback?: string) => fallback ?? _key;

const rows: EmployeeImportPreviewRowDto[] = [
  {
    rowNumber: 2,
    employeeCode: "NV001",
    fullName: "Nguyễn Văn An",
    nationalIdMasked: "0791******12",
    branchCode: "ĐT",
    jobTitle: "Kỹ thuật viên",
    employmentTypeLabel: "Chính thức",
    startDate: "2024-03-01",
    statusText: "Đang làm",
  },
  {
    rowNumber: 3,
    employeeCode: null,
    fullName: "Trần Thị Bình",
    nationalIdMasked: null,
    branchCode: "LVL/ĐT",
    jobTitle: "HỌC VIỆC CVDV",
    employmentTypeLabel: "Học việc",
    startDate: null,
    statusText: null,
  },
];

const meta: Meta<typeof EmployeeImportRowsTable> = {
  title: "Core/Employees/EmployeeImportRowsTable",
  component: EmployeeImportRowsTable,
  tags: ["autodocs"],
  args: { rows, t },
};

export default meta;
type Story = StoryObj<typeof EmployeeImportRowsTable>;

export const CoDuLieu: Story = {};
export const Rong: Story = { args: { rows: [] } };
