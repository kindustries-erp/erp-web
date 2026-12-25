import type { V2FilterGroupItem } from "@/v2/shared/components";
import type { InvoiceDirection } from "@/v2/core/invoices";

type Translate = (key: string, fallback?: string) => string;

/** Các mục của popover "Bộ lọc" trên danh sách hóa đơn, chọn một mục mỗi lần */
export const getListFilters = (t: Translate): V2FilterGroupItem[] => [
  { key: "all", label: t("v2.invoices.taxTabs.all", "Tất cả") },
  { key: "new", label: t("v2.invoices.taxTabs.new", "Mới") },
  {
    key: "replacement",
    label: t("v2.invoices.taxTabs.replacement", "Thay thế"),
  },
  {
    key: "adjustment",
    label: t("v2.invoices.taxTabs.adjustment", "Điều chỉnh"),
  },
  {
    key: "pdf-available",
    label: t("v2.invoices.taxTabs.pdfAvailable", "Đã có PDF gốc"),
  },
  {
    key: "pdf-missing",
    label: t("v2.invoices.taxTabs.pdfMissing", "Chưa có PDF gốc"),
  },
];

/**
 * Chọn chế độ xem thì bỏ ẩn/hiện và thứ tự người dùng tự chỉnh, về bộ cột chuẩn trong
 * `invoiceColumns.views.ts` (cột ẩn sẵn đi theo `defaultHidden`).
 */
const STANDARD_COLUMNS = { visibility: {}, order: [] };

export const getViewModes = (t: Translate) => [
  {
    key: "overview",
    label: t("v2.invoices.views.overview", "Tổng quan"),
    isSystem: true,
    columns: STANDARD_COLUMNS,
  },
  {
    key: "audit",
    label: t("v2.invoices.views.audit", "Kiểm toán / Đối soát"),
    isSystem: true,
    columns: STANDARD_COLUMNS,
  },
  {
    key: "tax",
    label: t("v2.invoices.views.tax", "Thuế & Kê khai"),
    isSystem: true,
    columns: STANDARD_COLUMNS,
  },
];

/** Bảng danh sách theo chiều hóa đơn; giữ nguyên tableId chuẩn của ERP để tái sử dụng preference */
export const invoiceTableId = (direction: InvoiceDirection) =>
  `erp-invoices-table-${direction}`;
