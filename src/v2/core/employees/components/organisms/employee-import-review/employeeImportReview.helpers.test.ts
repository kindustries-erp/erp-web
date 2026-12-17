import { describe, expect, it } from "vitest";
import type { EmployeeImportRawRowDto } from "../../../api/dtos/employeeImport.dto";
import {
  groupErrorsByRow,
  groupWarningsByColumn,
  stripIssuePrefix,
} from "./employeeImportReview.helpers";

const issueRows: EmployeeImportRawRowDto[] = [
  { rowNumber: 131, values: { fullName: "Trần Đình Thu", nationalId: "001" } },
  {
    rowNumber: 48,
    values: { fullName: "Trần Bích Thu", nationalId: "[CẦN BỔ SUNG]" },
  },
  {
    rowNumber: 15,
    values: {
      fullName: "Nguyễn Nhân",
      leaveDate: "Đã nghỉ 22/07",
      nationalId: "x",
    },
  },
];

describe("employeeImportReview.helpers", () => {
  it("stripIssuePrefix", () => {
    expect(stripIssuePrefix('Dòng 5, cột "Số CCCD": sai')).toBe("sai");
    expect(stripIssuePrefix("Dòng 8 trùng với dòng 6")).toBe(
      "Dòng 8 trùng với dòng 6",
    );
  });

  it("groupErrorsByRow: gộp lỗi theo dòng, kèm tên và giá trị; lỗi cấp file để riêng", () => {
    const res = groupErrorsByRow(
      [
        {
          row: 131,
          key: "nationalId",
          column: "Số CCCD",
          code: "DUPLICATE",
          message: "Dòng 131 trùng với dòng 49",
        },
        { row: 0, code: "NO_DATA", message: "File không có dữ liệu" },
        {
          row: 131,
          key: "leaveDate",
          column: "Ngày nghỉ việc",
          code: "BUSINESS",
          message: "x",
        },
      ],
      issueRows,
    );
    expect(res.fileErrors).toHaveLength(1);
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0]).toMatchObject({ row: 131, name: "Trần Đình Thu" });
    expect(res.rows[0].issues).toHaveLength(2);
    expect(res.rows[0].values.nationalId).toBe("001");
  });

  it("groupWarningsByColumn: nhóm theo cột, nhóm đông lên trước, mỗi người một lần", () => {
    const groups = groupWarningsByColumn(
      [
        {
          row: 15,
          key: "leaveDate",
          column: "Ngày nghỉ việc",
          code: "INVALID_DATE",
          message: 'Dòng 15, cột "Ngày nghỉ việc": sai',
        },
        {
          row: 48,
          key: "nationalId",
          column: "Số CCCD",
          code: "CUSTOM",
          message: "a",
        },
        {
          row: 15,
          key: "nationalId",
          column: "Số CCCD",
          code: "CUSTOM",
          message: "a",
        },
        {
          row: 15,
          key: "nationalId",
          column: "Số CCCD",
          code: "CUSTOM",
          message: "a",
        },
      ],
      issueRows,
    );
    expect(groups.map((g) => [g.key, g.rows.length])).toEqual([
      ["nationalId", 2],
      ["leaveDate", 1],
    ]);
    expect(groups[0].rows.map((r) => r.row)).toEqual([15, 48]);
    expect(groups[1].rows[0]).toEqual({
      row: 15,
      name: "Nguyễn Nhân",
      value: "Đã nghỉ 22/07",
      message: "sai",
    });
  });
});
