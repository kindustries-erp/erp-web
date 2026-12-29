import type {
  InvoiceBranchRef,
  InvoicePdfStatus,
  InvoiceRow,
  InvoiceView,
} from "./invoice.types";

const VIEW_KEYS: readonly InvoiceView[] = ["overview", "audit", "tax"];

export function isInvoiceView(value: string): value is InvoiceView {
  return (VIEW_KEYS as readonly string[]).includes(value);
}

/** Trạng thái PDF của dòng; API cũ chưa trả `pdfStatus` thì suy từ khóa file. */
export function resolveInvoicePdfStatus(
  row: Pick<InvoiceRow, "pdfStatus" | "pdfFileKey" | "pdfSource">,
): InvoicePdfStatus {
  if (row.pdfStatus) return row.pdfStatus;
  if (row.pdfFileKey) return "AVAILABLE";
  return row.pdfSource === "failed" ? "FAILED" : "MISSING";
}

/**
 * Hiện hành động "Thông tin tra cứu" cho hóa đơn chưa có PDF (mua vào và bán ra),
 * mở tab Tài liệu có mục PDF gốc để tải lại, tải lên tay hoặc mở cổng tra cứu.
 */
export function shouldShowInvoiceLookupAction(
  row: Pick<InvoiceRow, "pdfFileKey" | "attachmentCount" | "pdfSource">,
): boolean {
  const hasPdf =
    Boolean(row.pdfFileKey) ||
    row.pdfSource === "provider_original" ||
    row.pdfSource === "manual_upload" ||
    (row.attachmentCount ?? 0) > 0;
  return !hasPdf;
}

/** Giải quyết danh sách chi nhánh hiển thị từ `row.branches` (API) hoặc tra cứu qua `branchMap`. */
export function resolveInvoiceBranches(
  row: Pick<InvoiceRow, "branches" | "branchIds" | "branchId">,
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>,
): InvoiceBranchRef[] {
  if (row.branches && row.branches.length > 0) {
    return row.branches;
  }
  const ids = row.branchIds?.length
    ? row.branchIds
    : row.branchId
      ? [row.branchId]
      : [];
  if (!branchMap || ids.length === 0) return [];
  return ids.flatMap((id) => {
    const branch = branchMap.get(id);
    return branch ? [branch] : [];
  });
}

/** Chuỗi tên chi nhánh nối bằng dấu phẩy, fallback `branchName` nếu API legacy trả về. */
export function resolveInvoiceBranchLabels(
  row: Pick<InvoiceRow, "branches" | "branchIds" | "branchId" | "branchName">,
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>,
): string {
  const resolved = resolveInvoiceBranches(row, branchMap);
  if (resolved.length > 0) {
    return resolved.map((b) => b.name || b.code).join(", ");
  }
  return row.branchName?.trim() || "";
}

export const formatInvoiceMoney = (value: number): string =>
  `${value.toLocaleString("vi-VN")} ₫`;
