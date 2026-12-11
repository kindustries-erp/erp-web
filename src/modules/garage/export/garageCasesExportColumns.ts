/** Nhóm cột của bảng kê phiếu dịch vụ, khớp `COMPLETED_CASES_COLUMNS` phía API. */
export const GARAGE_CASES_EXPORT_GROUP_KEYS = [
  "general",
  "receivable",
  "payable",
  "profit",
  "vehicle",
  "system",
] as const;

export type GarageCasesExportGroupKey =
  (typeof GARAGE_CASES_EXPORT_GROUP_KEYS)[number];

export interface GarageCasesExportColumnItem {
  key: string;
  group: GarageCasesExportGroupKey;
  /** Nhãn mặc định (fallback khi thiếu khóa i18n). */
  defaultLabel: string;
}

export const ALL_GARAGE_CASES_EXPORT_COLUMNS: GarageCasesExportColumnItem[] = [
  { key: "index", group: "general", defaultLabel: "STT" },
  { key: "soChungTu", group: "general", defaultLabel: "Số phiếu" },
  { key: "bienSoXe", group: "general", defaultLabel: "Biển số xe" },
  { key: "khachHangCode", group: "general", defaultLabel: "Mã KH" },
  { key: "khachHangName", group: "general", defaultLabel: "Tên khách hàng" },
  { key: "tenKhachHang", group: "general", defaultLabel: "Tên trên phiếu" },
  { key: "tenTinhTrangDichVu", group: "general", defaultLabel: "Trạng thái" },
  { key: "classification", group: "general", defaultLabel: "Phân loại" },
  { key: "ngayTiepNhan", group: "general", defaultLabel: "Ngày tiếp nhận" },
  {
    key: "ngayHoanThanhCongViec",
    group: "general",
    defaultLabel: "Ngày hoàn thành",
  },
  { key: "branchName", group: "general", defaultLabel: "Chi nhánh" },

  { key: "phaiThuBaoHiem", group: "receivable", defaultLabel: "Phải thu BH" },
  { key: "phaiThuKhachHang", group: "receivable", defaultLabel: "Phải thu KH" },
  {
    key: "phaiThuChuaPhanBen",
    group: "receivable",
    defaultLabel: "HH chung chưa phân bên",
  },
  { key: "phaiThu", group: "receivable", defaultLabel: "Phải thu" },
  { key: "daThu", group: "receivable", defaultLabel: "Đã thu" },
  { key: "conPhaiThu", group: "receivable", defaultLabel: "Còn lại phải thu" },
  { key: "ghiChuThu", group: "receivable", defaultLabel: "Ghi chú thu" },
  { key: "duThu", group: "receivable", defaultLabel: "Dự thu" },

  {
    key: "chiPhiNhanCong",
    group: "payable",
    defaultLabel: "Chi phí nhân công",
  },
  { key: "chiPhiPhuTung", group: "payable", defaultLabel: "Chi phí phụ tùng" },
  { key: "hhMoiGioi", group: "payable", defaultLabel: "HH môi giới" },
  { key: "hhGiamDinh", group: "payable", defaultLabel: "HH giám định viên" },
  {
    key: "hhChung",
    group: "payable",
    defaultLabel: "HH chung, chưa vào phải trả",
  },
  { key: "phaiTra", group: "payable", defaultLabel: "Phải trả" },
  { key: "daTra", group: "payable", defaultLabel: "Đã trả" },
  { key: "conPhaiTra", group: "payable", defaultLabel: "Còn lại phải trả" },
  { key: "ghiChuTra", group: "payable", defaultLabel: "Ghi chú trả" },
  { key: "duChi", group: "payable", defaultLabel: "Dự chi" },

  { key: "vatAmount", group: "profit", defaultLabel: "Thuế GTGT" },
  { key: "doanhThu", group: "profit", defaultLabel: "Doanh thu" },
  { key: "chiPhi", group: "profit", defaultLabel: "Chi phí / Giá vốn" },
  { key: "loiNhuan", group: "profit", defaultLabel: "Lợi nhuận gộp" },
  { key: "margin", group: "profit", defaultLabel: "Biên LN (%)" },
  {
    key: "linkedInvoices",
    group: "profit",
    defaultLabel: "Hóa đơn VAT liên kết",
  },

  // Nhóm xe và đối tượng thanh toán: cột tùy chọn, khóa trùng khóa cột của bảng và API.
  { key: "soKhung", group: "vehicle", defaultLabel: "Số khung" },
  { key: "hangXe", group: "vehicle", defaultLabel: "Hãng xe" },
  { key: "dongXe", group: "vehicle", defaultLabel: "Dòng xe" },
  { key: "namSanXuat", group: "vehicle", defaultLabel: "Năm SX" },
  {
    key: "doiTuongThanhToan",
    group: "vehicle",
    defaultLabel: "Đối tượng thanh toán",
  },

  // Cột tùy chọn: không nằm trong mặc định, chỉ có khi người dùng chọn.
  { key: "exclusionRules", group: "system", defaultLabel: "Quy tắc loại trừ" },
  { key: "createdAt", group: "system", defaultLabel: "Ngày tạo" },
  { key: "updatedAt", group: "system", defaultLabel: "Ngày cập nhật" },
  { key: "dataAsOf", group: "system", defaultLabel: "Dữ liệu lúc" },
];

/** Các cột nằm ngoài bộ mặc định 35 cột (chỉ xuất khi người dùng chọn). */
const OPTIONAL_GARAGE_CASES_EXPORT_KEYS = new Set([
  "soKhung",
  "hangXe",
  "dongXe",
  "namSanXuat",
  "doiTuongThanhToan",
  "exclusionRules",
  "createdAt",
  "updatedAt",
  "dataAsOf",
]);

/** Mặc định xuất đủ mọi cột, khớp hành vi khi API không nhận `selectedColumns`. */
export const DEFAULT_GARAGE_CASES_EXPORT_COLUMNS =
  ALL_GARAGE_CASES_EXPORT_COLUMNS.filter(
    (column) => !OPTIONAL_GARAGE_CASES_EXPORT_KEYS.has(column.key),
  ).map((column) => column.key);

export const GARAGE_CASES_EXPORT_COLUMNS_STORAGE_KEY =
  "garage_cases_export_columns_v3";

/** Key đã lưu trước khi có cột hoa hồng; chỉ đọc để chuyển sang v3. */
const PRE_COMMISSION_STORAGE_KEY = "garage_cases_export_columns_v2";

/** Key v1 đã lưu trước khi Thuế GTGT thành cột mặc định; chỉ đọc để chuyển tiếp. */
const LEGACY_GARAGE_CASES_EXPORT_COLUMNS_STORAGE_KEY =
  "garage_cases_export_columns_v1";

function readStoredColumns(storageKey: string): string[] | null {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter((key): key is string => typeof key === "string");
      }
    }
  } catch {
    /* localStorage không khả dụng hoặc dữ liệu hỏng: bỏ qua */
  }
  return null;
}

/** Chèn Thuế GTGT ngay trước Doanh thu; thiếu Doanh thu thì thêm cuối. */
function insertVatColumn(columns: string[]): string[] {
  if (columns.includes("vatAmount")) return columns;
  const next = [...columns];
  const revenueIdx = next.indexOf("doanhThu");
  if (revenueIdx < 0) next.push("vatAmount");
  else next.splice(revenueIdx, 0, "vatAmount");
  return next;
}

/** Cột mới chèn sau cột neo (thiếu cột neo thì thêm cuối); cột đã có thì giữ nguyên. */
const COMMISSION_COLUMN_ANCHORS: [string, string[]][] = [
  ["phaiThuKhachHang", ["phaiThuChuaPhanBen"]],
  ["chiPhiPhuTung", ["hhMoiGioi", "hhGiamDinh", "hhChung"]],
];

function insertCommissionColumns(columns: string[]): string[] {
  const next = [...columns];
  for (const [anchor, keys] of COMMISSION_COLUMN_ANCHORS) {
    const missing = keys.filter((key) => !next.includes(key));
    const at = next.indexOf(anchor);
    next.splice(at < 0 ? next.length : at + 1, 0, ...missing);
  }
  return next;
}

/** Lựa chọn lưu bởi bản cũ, đã chèn Thuế GTGT nếu là v1. */
function readPreCommissionColumns(): string[] | null {
  const previous = readStoredColumns(PRE_COMMISSION_STORAGE_KEY);
  if (previous) return previous;
  const legacy = readStoredColumns(
    LEGACY_GARAGE_CASES_EXPORT_COLUMNS_STORAGE_KEY,
  );
  return legacy ? insertVatColumn(legacy) : null;
}

export function loadSavedGarageCasesExportColumns(): string[] {
  const current = readStoredColumns(GARAGE_CASES_EXPORT_COLUMNS_STORAGE_KEY);
  if (current) return current;

  const older = readPreCommissionColumns();
  if (older) {
    // Chuyển một lần: sau khi lưu v3, cột người dùng bỏ tick sẽ không bị chèn lại.
    const migrated = insertCommissionColumns(older);
    saveGarageCasesExportColumns(migrated);
    return migrated;
  }
  return DEFAULT_GARAGE_CASES_EXPORT_COLUMNS;
}

export function saveGarageCasesExportColumns(columns: string[]): void {
  try {
    localStorage.setItem(
      GARAGE_CASES_EXPORT_COLUMNS_STORAGE_KEY,
      JSON.stringify(columns),
    );
  } catch {
    /* localStorage không khả dụng: bỏ qua */
  }
}
