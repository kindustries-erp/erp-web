import type { Meta, StoryObj } from "@storybook/react";
import "../employees.locale";
import type { EmployeeImportPreviewDto } from "../api/dtos/employeeImport.dto";
import type { EmployeeImportDrawerState } from "./EmployeeImportDrawer.type";
import type { EmployeeImportEdits } from "./useEmployeeImportEdits";
import { EmployeeImportDrawerView } from "./EmployeeImportDrawer.view";

const t = (_key: string, fallback?: string) => fallback ?? _key;
const noop = () => undefined;

const preview: EmployeeImportPreviewDto = {
  dryRun: true,
  totalRows: 135,
  validCount: 134,
  errorCount: 1,
  warningCount: 93,
  summary: { toCreate: 134, toUpdate: 0 },
  errors: [
    {
      row: 131,
      column: "Số CCCD",
      key: "nationalId",
      code: "DUPLICATE",
      message: "Dòng 131 trùng với dòng 49",
      severity: "error",
    },
  ],
  issueRows: [
    {
      rowNumber: 131,
      values: { fullName: "Trần Văn B", nationalId: "083093007232" },
    },
  ],
  skippedRows: [],
  warnings: [
    {
      row: 48,
      column: "Số CCCD",
      code: "CUSTOM",
      message:
        'Dòng 48, cột "Số CCCD": CCCD phải gồm 9 hoặc 12 chữ số, đã để trống',
      severity: "warning",
    },
  ],
  rows: [
    {
      rowNumber: 6,
      employeeCode: null,
      fullName: "Nguyễn Văn A",
      nationalIdMasked: "********7232",
      branchCode: "ĐT",
      jobTitle: "Giám đốc kinh doanh",
      employmentType: "OFFICIAL",
      employmentTypeLabel: "Chính thức",
      startDate: "2025-09-09T17:00:00.000Z",
      statusText: "Đang làm",
    },
  ],
};

const edits: EmployeeImportEdits = {
  edits: { cells: { 131: { nationalId: "001090000009" } }, skipRows: [] },
  editCount: 1,
  dirty: true,
  editCell: noop,
  toggleSkip: noop,
  setSkipped: noop,
  cellValue: (row, key) =>
    row === 131 && key === "nationalId" ? "001090000009" : undefined,
  isSkipped: () => false,
  markChecked: noop,
  reset: noop,
};

const baseState: EmployeeImportDrawerState = {
  file: null,
  preview: null,
  tab: "issues",
  setTab: noop,
  checking: false,
  submitting: false,
  downloading: false,
  canSubmit: false,
  confirmOpen: false,
  confirmMessage: "Import 134 nhân viên (tạo mới 134, cập nhật 0)?",
  selectFiles: noop,
  downloadTemplate: noop,
  chooseAnother: noop,
  requestSubmit: noop,
  cancelSubmit: noop,
  confirmSubmit: noop,
  edits: {
    ...edits,
    edits: { cells: {}, skipRows: [] },
    editCount: 0,
    dirty: false,
    cellValue: () => undefined,
  },
  rowNames: { 131: "Trần Văn B" },
  bankOptions: [{ value: "VCB", label: "VCB · Vietcombank" }],
  catalogOptions: {
    department: [
      { value: "Dịch vụ", label: "Dịch vụ" },
      { value: "Kế toán", label: "Kế toán" },
    ],
    employmentType: [
      { value: "Học việc", label: "Học việc" },
      { value: "Chính thức", label: "Chính thức" },
    ],
  },
  branchOptions: [
    { value: "ĐT", label: "ĐT · Đào Trí" },
    { value: "LVL", label: "LVL · Lê Văn Lương" },
  ],
};

const file = new File(["x"], "Danh sach nhan su.xlsx");

const meta: Meta<typeof EmployeeImportDrawerView> = {
  title: "Core/Employees/EmployeeImportDrawer",
  component: EmployeeImportDrawerView,
  tags: ["autodocs"],
  args: { open: true, t, state: baseState, onClose: noop },
};

export default meta;
type Story = StoryObj<typeof EmployeeImportDrawerView>;

export const ChonFile: Story = {};
export const DangKiemTra: Story = {
  args: { state: { ...baseState, file, checking: true } },
};
export const CoLoi: Story = {
  args: { state: { ...baseState, file, preview } },
};
export const DaSuaChuaKiemTra: Story = {
  args: { state: { ...baseState, file, preview, edits } },
};
export const SanSangImport: Story = {
  args: {
    state: {
      ...baseState,
      file,
      tab: "rows",
      canSubmit: true,
      preview: { ...preview, errorCount: 0, errors: [] },
    },
  },
};
