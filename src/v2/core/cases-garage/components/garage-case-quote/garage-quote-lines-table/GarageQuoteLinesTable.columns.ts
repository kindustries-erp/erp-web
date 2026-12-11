import type {
  V2DrawerLinesColumn,
  V2DrawerLinesLayout,
} from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import type { GarageCaseLine } from "../../../cases";
import {
  approvedByInsurer,
  formatQuoteCost,
  formatQuoteNumber,
  formatQuotePercent,
  GarageQuoteLineKind,
} from "./GarageQuoteLinesTable.helper";

type Translate = (key: string, fallback: string) => string;

export interface GarageQuoteLineColumn extends V2DrawerLinesColumn {
  value: (line: GarageCaseLine, index: number) => string;
}

const number: V2DrawerLinesLayout = { width: 110, align: "right" };
const narrow: V2DrawerLinesLayout = { width: 56, align: "right" };

export function buildGarageQuoteLineColumns(
  t: Translate,
  kind: GarageQuoteLineKind,
  hasInsurance: boolean,
): GarageQuoteLineColumn[] {
  const column = (
    id: string,
    fallback: string,
    layout: V2DrawerLinesLayout,
    value: GarageQuoteLineColumn["value"],
  ): GarageQuoteLineColumn => ({
    id,
    header: t(`v2.garageCases.quote.lines.columns.${id}`, fallback),
    ...layout,
    value,
  });
  const isParts = kind === GarageQuoteLineKind.PARTS;

  return [
    column("index", "STT", { width: 44, align: "center" }, (_, index) =>
      String(index + 1),
    ),
    column("code", "Mã", { width: 110 }, (line) => line.productCode || "—"),
    column(
      "name",
      "Nội dung",
      { grow: true, minWidth: 200, wrap: true },
      (line) => line.description || line.productName || "—",
    ),
    column("quantity", "SL", narrow, (line) =>
      formatQuoteNumber(line.quantity),
    ),
    column("unitPrice", "Đơn giá", number, (line) =>
      formatQuoteNumber(line.unitPrice),
    ),
    column("discount", "% giảm", narrow, (line) =>
      formatQuotePercent(line.lineDiscountRate),
    ),
    column("amount", "Thành tiền", number, (line) =>
      formatQuoteNumber(line.amountBeforeTax),
    ),
    ...(hasInsurance
      ? [
          column("insuranceApproved", "BH duyệt", number, (line) =>
            formatQuoteNumber(approvedByInsurer(line)),
          ),
        ]
      : []),
    column("tax", "Thuế", narrow, (line) => formatQuotePercent(line.taxRate)),
    ...(isParts
      ? [
          column("unitCost", "ĐG vốn", number, (line) =>
            formatQuoteCost(line.partsCost),
          ),
          column("totalCost", "Tổng vốn", number, (line) =>
            formatQuoteCost(line.totalCost),
          ),
        ]
      : []),
  ];
}
