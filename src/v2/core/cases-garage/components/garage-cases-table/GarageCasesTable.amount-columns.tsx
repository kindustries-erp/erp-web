import { headerFilter } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import {
  GarageCaseColumnKey as Key,
  type GarageCaseColumnContext,
} from "./GarageCaseColumns.type";
import { GarageCaseAmountText } from "./garage-case-amount-text";

type AmountKey =
  | Key.PARTS_AMOUNT
  | Key.SERVICE_AMOUNT
  | Key.DISCOUNT_AMOUNT
  | Key.PRE_TAX_AMOUNT
  | Key.VAT_AMOUNT;

const AMOUNT_COLUMNS: ReadonlyArray<[AmountKey, string]> = [
  [Key.PARTS_AMOUNT, "Tiền phụ tùng"],
  [Key.SERVICE_AMOUNT, "Tiền dịch vụ"],
  [Key.DISCOUNT_AMOUNT, "Chiết khấu"],
  [Key.PRE_TAX_AMOUNT, "Tiền chưa thuế"],
  [Key.VAT_AMOUNT, "Tiền thuế GTGT"],
];

/**
 * Bộ cột tiền như KGara: phụ tùng, dịch vụ (trước chiết khấu), chiết khấu, chưa thuế (sau chiết khấu),
 * thuế GTGT. Chưa thuế + thuế = Tổng phải thu. Có dòng tổng.
 */
export function buildGarageCaseAmountColumns(
  ctx: GarageCaseColumnContext,
): V2Column<GarageCaseListItem>[] {
  const { t } = ctx;
  return AMOUNT_COLUMNS.map(([key, fallback]) => ({
    key,
    ...headerFilter.amount(t(`v2.garageCases.columns.${key}`, fallback), {
      showBlankOption: true,
    }),
    size: 130,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    summary: { variant: "amount" },
    cell: (row) => <GarageCaseAmountText value={row[key] ?? null} />,
  }));
}
