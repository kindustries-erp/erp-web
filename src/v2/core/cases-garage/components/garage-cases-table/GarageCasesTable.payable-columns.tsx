import { headerFilter } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import {
  GarageCaseColumnKey as Key,
  type GarageCaseColumnContext,
} from "./GarageCaseColumns.type";
import { GarageCaseAmountText } from "./garage-case-amount-text";
import { PAYABLE_SOFT_TINT } from "./garageCaseTint";

type SplitKey =
  | Key.PAYABLE_PARTS
  | Key.PAYABLE_OUTSOURCE
  | Key.PAYABLE_COMMISSION
  | Key.PAYABLE_OTHER;

/** Nhãn cột, rồi tooltip lấy từ nhãn cơ cấu chi phí của drawer (có số tài khoản). */
const SPLITS: [SplitKey, string, string, string][] = [
  [Key.PAYABLE_PARTS, "PT kho", "parts", "Phụ tùng kho (1541)"],
  [
    Key.PAYABLE_OUTSOURCE,
    "Mua ngoài",
    "outsource",
    "Mua ngoài, dịch vụ (1542)",
  ],
  [Key.PAYABLE_COMMISSION, "Hoa hồng", "commission", "Hoa hồng (1543)"],
  [Key.PAYABLE_OTHER, "Chi phí khác", "other", "Khác"],
];

/**
 * Bốn cột tách "Tổng phải trả" theo bút toán KGara (API tính, cộng lại = phải trả). Phiếu chưa có chi phí
 * hoặc không có bút toán thì "—". Khác gồm cả phần chênh lệch so với sổ. Có lọc, sắp; không có dòng tổng.
 */
export function buildGarageCasePayableSplitColumns({
  t,
}: Pick<GarageCaseColumnContext, "t">): V2Column<GarageCaseListItem>[] {
  return SPLITS.map(([key, fallback, costKey, costFallback]) => ({
    key,
    ...headerFilter.amount(t(`v2.garageCases.columns.${key}`, fallback), {
      showBlankOption: true,
    }),
    tooltip:
      key === Key.PAYABLE_OTHER
        ? t(
            "v2.garageCases.payableSplit.otherHint",
            "Bút toán tài khoản khác và chênh lệch so với sổ",
          )
        : t(`v2.garageCases.quote.cost.${costKey}`, costFallback),
    size: 130,
    align: TableColumnAlign.RIGHT,
    className: PAYABLE_SOFT_TINT,
    mobileSlot: "hidden",
    // Không có dòng tổng: API phải mở sổ KGara của mọi phiếu để cộng (list chậm từ ~0,4s lên ~3s).
    cell: (row: GarageCaseListItem) => (
      <GarageCaseAmountText value={row[key] ?? null} />
    ),
  }));
}
