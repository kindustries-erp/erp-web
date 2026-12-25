import { V2Badge, V2TableText } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import type { InvoiceItemLinkRow } from "../../../domain/invoiceStock";

type Translate = (key: string, fallback?: string) => string;
const P = "v2.inventoryMovements.invoiceStock.receipt";
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

/** Dòng mua đã ghép mã hàng, còn hiệu lực và không phải hàng thay thế thì khớp được với phiếu nhập */
export const canMatchReceipt = (row: InvoiceItemLinkRow): boolean =>
  row.direction === "IN" &&
  Boolean(row.itemCode) &&
  row.status !== "IGNORED" &&
  row.status !== "PENDING" &&
  !row.isSubstitute &&
  !row.needsOffset;

/** Cột "Phiếu nhập": đã khớp, có gợi ý hay chưa có phiếu nhập; bấm để chọn phiếu khi có `onReceipt` */
export const buildInvoiceReceiptColumn = (
  t: Translate,
  onReceipt?: (row: InvoiceItemLinkRow) => void,
): V2Column<InvoiceItemLinkRow> => ({
  key: "receiptMatchedQty",
  label: t(`${P}.column`, "Phiếu nhập"),
  size: 170,
  enableResizing: true,
  mobileSlot: "meta",
  cell: (row) => {
    if (!canMatchReceipt(row)) return "—";
    const matched = row.receiptMatchedQty ?? 0;
    if (matched > 0 && matched >= row.qty - 0.0005)
      return onReceipt ? (
        <V2TableText
          text={t(`${P}.matched`, "Đã khớp")}
          onTextClick={() => onReceipt(row)}
        />
      ) : (
        <V2Badge variant="success">{t(`${P}.matched`, "Đã khớp")}</V2Badge>
      );
    const label =
      matched > 0
        ? `${t(`${P}.matched`, "Đã khớp")} ${num(matched)}/${num(row.qty)}`
        : row.receiptSuggested
          ? t(`${P}.suggested`, "Có gợi ý")
          : t(`${P}.none`, "Chưa có phiếu nhập");
    return onReceipt ? (
      <V2TableText text={label} onTextClick={() => onReceipt(row)} />
    ) : (
      <V2Badge variant={row.receiptSuggested ? "warning" : "outline"}>
        {label}
      </V2Badge>
    );
  },
});
