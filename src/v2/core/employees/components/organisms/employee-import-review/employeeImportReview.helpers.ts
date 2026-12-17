import type {
  EmployeeImportIssueDto,
  EmployeeImportRawRowDto,
} from "../../../api/dtos/employeeImport.dto";

/** Một người (một dòng trong file) đang có lỗi chặn import */
export interface ImportErrorRow {
  row: number;
  name: string;
  issues: EmployeeImportIssueDto[];
  values: Record<string, string>;
}

/** Một nhóm cảnh báo cùng cột, ví dụ "Số CCCD" của 68 người */
export interface ImportWarningGroupData {
  key: string;
  column: string;
  rows: Array<{
    row: number;
    name: string;
    value: string;
    message: string;
  }>;
}

/** Bỏ tiền tố `Dòng N, cột "X": ` của thông điệp API (giao diện đã hiện dòng và cột riêng) */
export const stripIssuePrefix = (message: string) =>
  message.replace(/^Dòng \d+(, cột "[^"]*")?: /, "");

const valuesOf = (issueRows: EmployeeImportRawRowDto[]) =>
  new Map(issueRows.map((r) => [r.rowNumber, r.values]));

/** Gom lỗi chặn theo từng dòng (mỗi người một thẻ); lỗi cấp file (`row = 0`) để riêng */
export function groupErrorsByRow(
  errors: EmployeeImportIssueDto[],
  issueRows: EmployeeImportRawRowDto[] = [],
): { fileErrors: EmployeeImportIssueDto[]; rows: ImportErrorRow[] } {
  const values = valuesOf(issueRows);
  const byRow = new Map<number, ImportErrorRow>();
  const fileErrors: EmployeeImportIssueDto[] = [];
  for (const issue of errors) {
    if (issue.row <= 0) {
      fileErrors.push(issue);
      continue;
    }
    const existing = byRow.get(issue.row);
    if (existing) {
      existing.issues.push(issue);
    } else {
      const rowValues = values.get(issue.row) ?? {};
      byRow.set(issue.row, {
        row: issue.row,
        name: rowValues.fullName ?? "",
        issues: [issue],
        values: rowValues,
      });
    }
  }
  return {
    fileErrors,
    rows: [...byRow.values()].sort((a, b) => a.row - b.row),
  };
}

/** Gom cảnh báo theo cột (mỗi nhóm một loại vấn đề), nhóm nhiều người lên trước */
export function groupWarningsByColumn(
  warnings: EmployeeImportIssueDto[],
  issueRows: EmployeeImportRawRowDto[] = [],
): ImportWarningGroupData[] {
  const values = valuesOf(issueRows);
  const groups = new Map<string, ImportWarningGroupData>();
  for (const w of warnings) {
    if (w.row <= 0) continue;
    const key = w.key ?? w.column ?? "other";
    const group = groups.get(key) ?? {
      key,
      column: w.column ?? key,
      rows: [],
    };
    if (!group.rows.some((r) => r.row === w.row)) {
      const rowValues = values.get(w.row) ?? {};
      group.rows.push({
        row: w.row,
        name: rowValues.fullName ?? "",
        value: rowValues[key] ?? "",
        message: stripIssuePrefix(w.message),
      });
    }
    groups.set(key, group);
  }
  return [...groups.values()]
    .map((g) => ({ ...g, rows: g.rows.sort((a, b) => a.row - b.row) }))
    .sort((a, b) => b.rows.length - a.rows.length);
}
