import { V2Badge, V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import type { InvoiceItemLinkRow } from "../../../domain/invoiceStock";

type Translate = (key: string, fallback?: string) => string;
const P = "v2.inventoryMovements.invoiceStock.substitute";
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

/** Hai cột của dòng hóa đơn thay thế: nhãn "Thay thế" (lọc được) và phiếu nhập không hóa đơn đang được bù */
export const buildInvoiceSubstituteColumns = (
  t: Translate,
): V2Column<InvoiceItemLinkRow>[] => [
  {
    key: "substitute",
    label: t(`${P}.column`, "Thay thế"),
    size: 120,
    enableResizing: true,
    mobileSlot: "hidden",
    filter: { valueType: ColumnValueType.SELECT },
    cell: (row) =>
      row.isSubstitute ? (
        <V2Badge variant="warning">{t(`${P}.badge`, "Thay thế")}</V2Badge>
      ) : row.needsOffset ? (
        <V2Badge variant="destructive">
          {t(`${P}.needsOffset`, "Cần bù phiếu nhập")}
        </V2Badge>
      ) : (
        "—"
      ),
  },
  {
    key: "offsetReceiptNo",
    label: t(`${P}.offsetColumn`, "Bù phiếu nhập"),
    size: 190,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) =>
      row.offsetReceiptNo ? (
        <V2Text as="span" variant="body-sm" className="block truncate">
          {`${row.offsetReceiptNo} · ${num(row.offsetQty ?? 0)}`}
          {row.offsetIssuedQty
            ? ` (${t(`${P}.issued`, "đã xuất")} ${num(row.offsetIssuedQty)})`
            : ""}
        </V2Text>
      ) : (
        "—"
      ),
  },
];
