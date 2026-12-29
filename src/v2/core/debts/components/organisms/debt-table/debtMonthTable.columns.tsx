import {
  V2Progress,
  V2TableText,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { debtGroupLabel } from "../../../domain/rules/debtGroupBy.rule";
import type { DebtGroupRow } from "../../../domain/types/debtGroup.types";
import { debtAmountColumn, type DebtTranslate } from "./debtTable.amounts";

/**
 * Cột bảng phải thu gộp theo tháng: số phiếu, tổng phải thu (kèm thanh tiến độ thu), đã thu, còn phải thu.
 * Một tháng gồm nhiều xe và nhiều khách nên không có cột xe, khách, đối tượng.
 */
export function buildDebtMonthColumns(
  t: DebtTranslate,
  openGroup: (row: DebtGroupRow) => void,
): V2Column<DebtGroupRow>[] {
  const f = (k: string, fb: string) => t(`v2.debts.fields.${k}`, fb);
  const received = f("received", "Đã thu");
  return [
    {
      key: "groupLabel",
      ...headerFilter(t("v2.debts.groupBy.month", "Tháng")),
      size: 170,
      mobileSlot: "title",
      cell: (row) => (
        <V2TableText
          text={debtGroupLabel(t, row)}
          onTextClick={() => openGroup(row)}
          onDetailClick={() => openGroup(row)}
        />
      ),
    },
    {
      key: "caseCount",
      ...headerFilter.qty(f("caseCount", "Số phiếu")),
      size: 140,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "subtitle",
      cell: (row) => <V2Text as="span">{row.caseCount}</V2Text>,
    },
    {
      ...debtAmountColumn<DebtGroupRow>(
        "totalAmount",
        f("receivableTotal", "Tổng phải thu"),
        { size: 200 },
      ),
      cell: (row) => (
        <div className="flex w-full flex-col items-end gap-1">
          <V2Text as="span" weight="semibold">
            {formatAmount(row.totalAmount)}
          </V2Text>
          <div role="img" aria-label={received} className="w-full">
            <V2Progress
              tone="emerald"
              value={
                row.totalAmount > 0
                  ? (row.paidAmount / row.totalAmount) * 100
                  : 0
              }
            />
          </div>
        </div>
      ),
    },
    debtAmountColumn<DebtGroupRow>("paidAmount", received, { size: 180 }),
    debtAmountColumn<DebtGroupRow>(
      "balanceAmount",
      t("v2.debts.kpi.remainingReceivable", "Còn phải thu"),
      { size: 180, strong: true, mobileSlot: "meta" },
    ),
  ];
}
