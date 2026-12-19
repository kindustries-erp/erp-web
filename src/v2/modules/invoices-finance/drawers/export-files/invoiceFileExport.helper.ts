import type {
  InvoiceFilesZipRequest,
  InvoiceFileType,
  InvoiceSyncDirection,
} from "../../api/dtos/invoiceSync.dto";

export type InvoiceFileScope = "selected" | "range";

/** Loại file đang bật, theo thứ tự PDF rồi XML */
export function pickFileTypes(
  flags: Record<InvoiceFileType, boolean>,
): InvoiceFileType[] {
  return (["pdf", "xml"] as const).filter((type) => flags[type]);
}

/** Tên file ZIP: `hoa_don_<chiều>_<phạm vi>.zip` */
export function buildZipFileName(input: {
  direction: InvoiceSyncDirection;
  scope: InvoiceFileScope;
  count: number;
  dateFrom: string;
  dateTo: string;
}): string {
  const dir = input.direction === "OUT" ? "ban_ra" : "mua_vao";
  const part =
    input.scope === "selected"
      ? `${input.count}_hd`
      : `${input.dateFrom}_${input.dateTo}`;
  return `hoa_don_${dir}_${part}.zip`;
}

/** Body của route ZIP; `null` khi chưa đủ điều kiện (chưa chọn loại file, dòng hoặc kỳ). */
export function buildZipRequest(input: {
  direction: InvoiceSyncDirection;
  scope: InvoiceFileScope;
  ids: string[];
  types: InvoiceFileType[];
  dateFrom: string;
  dateTo: string;
}): InvoiceFilesZipRequest | null {
  const { direction, scope, ids, types, dateFrom, dateTo } = input;
  if (!types.length) return null;
  if (scope === "selected") return ids.length ? { types, ids } : null;
  return dateFrom && dateTo
    ? { types, direction, date_from: dateFrom, date_to: dateTo }
    : null;
}

/** Dung lượng làm tròn để đọc nhanh, tối thiểu 0,1 MB */
export const toMegabytes = (bytes: number): string =>
  Math.max(bytes / 1024 / 1024, 0.1).toLocaleString("vi-VN", {
    maximumFractionDigits: 1,
  });
