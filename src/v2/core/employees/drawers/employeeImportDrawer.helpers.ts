import type { EmployeeImportPreviewDto } from "../api/dtos/employeeImport.dto";

type Translate = (key: string, fallback?: string) => string;

/** Thay `{{name}}` trong chuỗi đã dịch (t của họ employees chỉ nhận fallback dạng chuỗi) */
export const fillTemplate = (text: string, values: Record<string, number>) =>
  Object.entries(values).reduce(
    (acc, [name, value]) => acc.split(`{{${name}}}`).join(String(value)),
    text,
  );

/** Câu hỏi xác nhận trước khi ghi: số người tạo mới / cập nhật, kèm số dòng bỏ qua nếu có */
export function buildImportConfirmMessage(
  t: Translate,
  preview: EmployeeImportPreviewDto | null,
): string {
  const toCreate = preview?.summary.toCreate ?? preview?.validCount ?? 0;
  const toUpdate = preview?.summary.toUpdate ?? 0;
  const skipped = preview?.skippedRows?.length ?? 0;
  const base = fillTemplate(
    t(
      "v2.employees.import.confirmMessage",
      "Import {{count}} nhân viên (tạo mới {{create}}, cập nhật {{update}})?",
    ),
    { count: toCreate + toUpdate, create: toCreate, update: toUpdate },
  );
  if (!skipped) return base;
  return `${base} ${fillTemplate(
    t("v2.employees.import.confirmSkipped", "Bỏ qua {{count}} dòng."),
    { count: skipped },
  )}`;
}
