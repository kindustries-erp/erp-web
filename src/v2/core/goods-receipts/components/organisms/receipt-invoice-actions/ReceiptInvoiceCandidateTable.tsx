import {
  V2Badge,
  V2DrawerLinesTable,
  V2NumberInput,
  V2TableSelectCheckbox,
  V2Text,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  PRICE_DIFF_WARNING,
  formatPriceDiff,
  formatReceiptDay,
  pairKeyOf,
  suggestMatchQty,
  type ReceiptInvoiceCandidate,
} from "../../../domain/receiptInvoice";

const P = "v2.receiptInvoices";
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

export interface ReceiptInvoiceCandidateTableProps {
  rows: ReceiptInvoiceCandidate[];
  /** Số còn cần khớp của dòng đang xét */
  openQty: number;
  /** Số khớp theo khóa cặp; có khóa là đang được tích */
  picked: Record<string, number>;
  onChange: (picked: Record<string, number>) => void;
  emptyLabel: string;
}

/** Bảng gợi ý khớp: tích dòng thì điền sẵn số lượng, sửa được để chia cho nhiều chứng từ */
export function ReceiptInvoiceCandidateTable({
  rows,
  openQty,
  picked,
  onChange,
  emptyLabel,
}: ReceiptInvoiceCandidateTableProps) {
  const { t } = useV2Translation();
  const columns: V2DrawerLinesColumn[] = [
    { id: "select", header: "", width: 36, align: "center" },
    {
      id: "document",
      header: t(`${P}.columns.document`, "Chứng từ"),
      width: 150,
    },
    { id: "date", header: t(`${P}.columns.date`, "Ngày"), width: 92 },
    {
      id: "supplier",
      header: t(`${P}.columns.supplier`, "Nhà cung cấp"),
      grow: true,
      minWidth: 160,
      wrap: true,
    },
    {
      id: "openQty",
      header: t(`${P}.columns.openQty`, "Còn khớp được"),
      width: 112,
      align: "right",
    },
    {
      id: "price",
      header: t(`${P}.columns.price`, "Đơn giá"),
      width: 104,
      align: "right",
    },
    {
      id: "priceDiff",
      header: t(`${P}.columns.priceDiff`, "Lệch giá"),
      width: 80,
      align: "right",
    },
    {
      id: "qty",
      header: t(`${P}.columns.qty`, "Số khớp"),
      width: 104,
      align: "right",
    },
  ];

  const toggle = (row: ReceiptInvoiceCandidate) => {
    const key = pairKeyOf(row);
    const next = { ...picked };
    if (key in next) delete next[key];
    else next[key] = suggestMatchQty(openQty, picked, row);
    onChange(next);
  };

  const renderCell = (
    column: V2DrawerLinesColumn,
    row: ReceiptInvoiceCandidate,
  ) => {
    const key = pairKeyOf(row);
    switch (column.id) {
      case "select":
        return (
          <V2TableSelectCheckbox
            checked={key in picked}
            aria-label={`${t(`${P}.selectRow`, "Chọn")} ${row.documentNo}`}
            onCheckedChange={() => toggle(row)}
          />
        );
      case "document":
        return (
          <V2Text as="span" variant="body-sm" className="font-medium">
            {row.documentNo}
          </V2Text>
        );
      case "date":
        return formatReceiptDay(row.documentDate);
      case "supplier":
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <V2Text as="span" variant="body-sm">
              {row.supplierName || "—"}
            </V2Text>
            {!row.sameSupplier && (
              <V2Badge variant="outline" size="sm">
                {t(`${P}.otherSupplier`, "Khác nhà cung cấp")}
              </V2Badge>
            )}
          </div>
        );
      case "openQty":
        return `${num(row.openQty)} ${row.unit ?? ""}`.trim();
      case "price":
        return num(row.unitPrice);
      case "priceDiff": {
        if (row.priceDiff === null) return "—";
        const over = Math.abs(row.priceDiff) > PRICE_DIFF_WARNING;
        return (
          <V2Badge variant={over ? "warning" : "secondary"} size="sm">
            {formatPriceDiff(row.priceDiff)}
          </V2Badge>
        );
      }
      default:
        return key in picked ? (
          <V2NumberInput
            sizeVariant="xs"
            min={0}
            decimals={3}
            showCalculator={false}
            aria-label={`${t(`${P}.columns.qty`, "Số khớp")} ${row.documentNo}`}
            value={picked[key]}
            onValueChange={(value) =>
              onChange({ ...picked, [key]: value ?? 0 })
            }
            className="ml-auto w-24 text-right tabular-nums"
          />
        ) : (
          "—"
        );
    }
  };

  return (
    <V2DrawerLinesTable<ReceiptInvoiceCandidate>
      ariaLabel={t(`${P}.columns.document`, "Chứng từ")}
      columns={columns}
      rows={rows}
      getRowKey={pairKeyOf}
      renderCell={renderCell}
      emptyLabel={emptyLabel}
      maxHeight="45vh"
    />
  );
}
