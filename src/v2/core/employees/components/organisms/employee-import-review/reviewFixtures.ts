import type { EmployeeImportPreviewDto } from "../../../api/dtos/employeeImport.dto";

/** Dữ liệu mẫu cho story/test: 1 lỗi trùng CCCD, 2 cảnh báo CCCD, 1 cảnh báo ngày nghỉ */
export const reviewPreviewFixture: EmployeeImportPreviewDto = {
  dryRun: true,
  totalRows: 135,
  validCount: 134,
  errorCount: 1,
  warningCount: 3,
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
  warnings: [
    {
      row: 48,
      column: "Số CCCD",
      key: "nationalId",
      code: "CUSTOM",
      message:
        'Dòng 48, cột "Số CCCD": CCCD phải gồm 9 hoặc 12 chữ số, đã để trống',
      severity: "warning",
    },
    {
      row: 50,
      column: "Số CCCD",
      key: "nationalId",
      code: "CUSTOM",
      message:
        'Dòng 50, cột "Số CCCD": CCCD phải gồm 9 hoặc 12 chữ số, đã để trống',
      severity: "warning",
    },
    {
      row: 15,
      column: "Ngày nghỉ việc",
      key: "leaveDate",
      code: "INVALID_DATE",
      message:
        'Dòng 15, cột "Ngày nghỉ việc": không phải ngày hợp lệ (dd/MM/yyyy)',
      severity: "warning",
    },
  ],
  issueRows: [
    {
      rowNumber: 131,
      values: { fullName: "Trần Đình Thu", nationalId: "083093007232" },
    },
    {
      rowNumber: 48,
      values: { fullName: "Trần Bích Thu", nationalId: "[CẦN BỔ SUNG: CCCD]" },
    },
    {
      rowNumber: 50,
      values: { fullName: "Hồ Minh Khánh", nationalId: "[CẦN BỔ SUNG: CCCD]" },
    },
    {
      rowNumber: 15,
      values: { fullName: "Nguyễn Đỗ Thiện Nhân", leaveDate: "Đã Nghỉ 22/07" },
    },
  ],
  skippedRows: [],
  rows: [],
};

/** Như `reviewPreviewFixture` nhưng có 2 người lỗi chặn (để thử chọn nhiều ở khu Cần xử lý) */
export const reviewTwoErrorsFixture: EmployeeImportPreviewDto = {
  ...reviewPreviewFixture,
  errorCount: 2,
  errors: [
    ...reviewPreviewFixture.errors,
    {
      row: 132,
      column: "Họ tên",
      key: "fullName",
      code: "REQUIRED",
      message: "Thiếu họ tên",
      severity: "error",
    },
  ],
  issueRows: [
    ...(reviewPreviewFixture.issueRows ?? []),
    { rowNumber: 132, values: { fullName: "" } },
  ],
};
