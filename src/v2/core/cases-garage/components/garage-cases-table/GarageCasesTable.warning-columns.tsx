import { headerFilter } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import {
  GarageCaseColumnKey as Key,
  type GarageCaseColumnContext,
} from "./GarageCaseColumns.type";
import { GarageCaseAmountText } from "./garage-case-amount-text";
import { GarageCaseWarningCell } from "./garage-case-warning-cell";
import { garageCaseWarningFilterOptions } from "./garageCaseWarning.config";

/** Cảnh báo dữ liệu và hai khoản dư (thu dư, chi dư) để nhìn thấy và lọc được. */
export function buildGarageCaseWarningColumns({
  t,
}: GarageCaseColumnContext): V2Column<GarageCaseListItem>[] {
  const excess = (
    key: Key.OVER_COLLECTED | Key.OVER_PAID,
    fallback: string,
    tone: "pending" | "negative",
  ): V2Column<GarageCaseListItem> => ({
    key,
    // Không có dòng tổng: API giới hạn số khóa tổng.
    ...headerFilter.amount(t(`v2.garageCases.columns.${key}`, fallback), {
      showBlankOption: true,
    }),
    size: 120,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (row) => (
      <GarageCaseAmountText value={row[key]} tone={tone} hideZero />
    ),
  });

  return [
    {
      key: Key.DATA_WARNINGS,
      ...headerFilter.select(
        t("v2.garageCases.columns.dataWarnings", "Cảnh báo"),
        garageCaseWarningFilterOptions(t),
      ),
      size: 150,
      mobileSlot: "meta",
      cell: (row) => <GarageCaseWarningCell item={row} />,
    },
    excess(Key.OVER_COLLECTED, "Thu dư", "pending"),
    excess(Key.OVER_PAID, "Chi dư", "negative"),
  ];
}
