import * as React from "react";
import {
  V2DrawerLinesTable,
  V2Text,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceAdjustedLines } from "../../../domain/invoiceAdjustment.types";
import { formatSignedAmount } from "../../../domain/rules/invoiceDebt.rule";

const K = "v2.invoices.items";

interface UnmatchedRow {
  id: string;
  invoiceNo: string;
  name: string;
  unit: string;
  quantity: number;
  totalAmount: number;
}

/** Phần điều chỉnh không gắn được vào dòng hàng nào của hóa đơn gốc; không có thì ẩn. */
export const InvoiceAdjustedUnmatched: React.FC<{
  adjusted: InvoiceAdjustedLines;
}> = ({ adjusted }) => {
  const { t } = useV2Translation();
  const rows: UnmatchedRow[] = [
    ...adjusted.unmatched.map((line) => ({
      id: line.id,
      invoiceNo: line.invoiceNo,
      name: line.description || "—",
      unit: line.unit || "—",
      quantity: line.quantity,
      totalAmount: line.totalAmount,
    })),
    ...adjusted.adjustments
      .filter((item) => item.unspecifiedAmount !== 0)
      .map((item) => ({
        id: `rest-${item.invoiceId}`,
        invoiceNo: item.invoiceNo,
        name: t(`${K}.adjusted.unspecified`, "Phần không ghi trên dòng hàng"),
        unit: "—",
        quantity: 0,
        totalAmount: item.unspecifiedAmount,
      })),
  ];
  if (rows.length === 0) return null;

  const title = t(
    `${K}.adjusted.unmatchedTitle`,
    "Dòng điều chỉnh chưa khớp dòng hàng",
  );
  const columns: V2DrawerLinesColumn[] = [
    {
      id: "invoiceNo",
      header: t(`${K}.adjusted.invoiceNo`, "HĐ điều chỉnh"),
      width: 104,
    },
    {
      id: "name",
      header: t(`${K}.name`, "Diễn giải"),
      grow: true,
      minWidth: 180,
      wrap: true,
    },
    {
      id: "unit",
      header: t(`${K}.unit`, "ĐVT"),
      width: 52,
      align: "center",
    },
    {
      id: "quantity",
      header: t(`${K}.adjusted.quantity`, "± SL"),
      width: 56,
      align: "right",
    },
    {
      id: "totalAmount",
      header: t(`${K}.adjusted.amount`, "± Tiền"),
      width: 110,
      align: "right",
    },
  ];
  const renderCell = (column: V2DrawerLinesColumn, row: UnmatchedRow) => {
    if (column.id === "quantity")
      return row.quantity ? formatSignedAmount(row.quantity, 4) : "—";
    if (column.id === "totalAmount") return formatSignedAmount(row.totalAmount);
    return row[column.id as "invoiceNo" | "name" | "unit"];
  };

  return (
    <div
      className="mt-3 flex flex-col gap-1.5"
      data-testid="invoice-adjusted-unmatched"
    >
      <V2Text variant="body-sm" weight="medium">
        {title}
      </V2Text>
      <V2Text variant="caption" color="muted">
        {t(`${K}.adjusted.unmatchedHint`)}
      </V2Text>
      <V2DrawerLinesTable<UnmatchedRow>
        ariaLabel={title}
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.id}
        renderCell={renderCell}
      />
    </div>
  );
};
InvoiceAdjustedUnmatched.displayName = "InvoiceAdjustedUnmatched";
