import { describe, expect, it } from "vitest";
import type { EmployeeImportPreviewDto } from "../api/dtos/employeeImport.dto";
import {
  buildImportConfirmMessage,
  fillTemplate,
} from "./employeeImportDrawer.helpers";

const t = (_key: string, fallback?: string) => fallback ?? _key;

const preview = (
  patch: Partial<EmployeeImportPreviewDto> = {},
): EmployeeImportPreviewDto => ({
  dryRun: true,
  totalRows: 10,
  validCount: 7,
  errorCount: 0,
  warningCount: 0,
  summary: { toCreate: 5, toUpdate: 2 },
  errors: [],
  warnings: [],
  rows: [],
  ...patch,
});

describe("fillTemplate", () => {
  it("thay mọi biến {{name}}, kể cả lặp lại", () => {
    expect(fillTemplate("{{a}} + {{a}} = {{b}}", { a: 1, b: 2 })).toBe(
      "1 + 1 = 2",
    );
  });

  it("giữ nguyên chuỗi khi không có biến tương ứng", () => {
    expect(fillTemplate("Không đổi {{x}}", { y: 3 })).toBe("Không đổi {{x}}");
  });
});

describe("buildImportConfirmMessage", () => {
  it("ghi tổng, số tạo mới và cập nhật theo summary", () => {
    expect(buildImportConfirmMessage(t, preview())).toBe(
      "Import 7 nhân viên (tạo mới 5, cập nhật 2)?",
    );
  });

  it("thêm số dòng bỏ qua khi có", () => {
    expect(buildImportConfirmMessage(t, preview({ skippedRows: [3, 9] }))).toBe(
      "Import 7 nhân viên (tạo mới 5, cập nhật 2)? Bỏ qua 2 dòng.",
    );
  });

  it("dùng validCount khi API cũ không trả summary.toCreate", () => {
    expect(buildImportConfirmMessage(t, preview({ summary: {} }))).toBe(
      "Import 7 nhân viên (tạo mới 7, cập nhật 0)?",
    );
  });

  it("trả 0 khi chưa có preview", () => {
    expect(buildImportConfirmMessage(t, null)).toBe(
      "Import 0 nhân viên (tạo mới 0, cập nhật 0)?",
    );
  });
});
