import type {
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
