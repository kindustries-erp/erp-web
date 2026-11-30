import {
  CASE_EXPORT_ALL_COLUMNS,
  CASE_EXPORT_DEFAULT_COLUMNS,
} from "./GarageCaseExportDrawer.columns.config";

export const CASE_EXPORT_COLUMNS_STORAGE_KEY =
  "v2-garage-cases-export-columns-v2";
const PREVIOUS_STORAGE_KEY = "v2-garage-cases-export-columns";

/** Cột thêm sau khóa cũ: lựa chọn đã lưu trước đó được chèn sẵn để file xuất vẫn đủ chi phí. */
const ADDED_COLUMNS = [
  "unassignedCommissionAmount",
  "costBrokerCommission",
  "costAssessorCommission",
  "costGeneralCommission",
];

const readColumns = (key: string): unknown => {
  const raw = window.localStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
};

function readSavedColumns(): unknown {
  const current = readColumns(CASE_EXPORT_COLUMNS_STORAGE_KEY);
  if (current !== null) return current;
  const previous = readColumns(PREVIOUS_STORAGE_KEY);
  return Array.isArray(previous) && previous.length
    ? [...previous, ...ADDED_COLUMNS]
    : null;
}

/** Bộ cột đã lưu trên máy; bỏ khóa không còn tồn tại, rỗng thì dùng mặc định. */
export function loadCaseExportColumns(): string[] {
  try {
    const saved = readSavedColumns();
    const known = Array.isArray(saved)
      ? CASE_EXPORT_ALL_COLUMNS.filter((key) => saved.includes(key))
      : [];
    return known.length ? known : CASE_EXPORT_DEFAULT_COLUMNS;
  } catch {
    return CASE_EXPORT_DEFAULT_COLUMNS;
  }
}

export function saveCaseExportColumns(columns: string[]) {
  try {
    window.localStorage.setItem(
      CASE_EXPORT_COLUMNS_STORAGE_KEY,
      JSON.stringify(columns),
    );
  } catch {
    // Trình duyệt chặn lưu trữ: chỉ mất lựa chọn ở lần mở sau.
  }
}
