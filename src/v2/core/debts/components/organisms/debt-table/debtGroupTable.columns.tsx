import { V2TableText, V2Text, type V2Column } from "@/v2/shared/components";
import { V2TableDateCell } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { DEBT_AGING_BUCKETS } from "../../../domain/rules/debtAging.rule";
import { isUnassignedDebtGroupKey } from "../../../domain/rules/debtGroupBy.rule";
import type {
  DebtDirection,
  DebtGroupBy,
  DebtGroupRow,
} from "../../../domain/types/debtGroup.types";
import {
  debtAmountColumn,
  debtMoneyColumns,
  type DebtTranslate,
} from "./debtTable.amounts";

export interface DebtGroupColumnOptions {
  direction: DebtDirection;
  groupBy: DebtGroupBy;
  openGroup: (row: DebtGroupRow) => void;
}

/** Tên hiển thị của nhóm; nhóm không gắn được (khóa `case:`) hiện nhãn "Không biển số" / "Chưa gắn". */
export function debtGroupDisplayLabel(
  t: DebtTranslate,
  row: Pick<DebtGroupRow, "groupBy" | "groupKey" | "groupLabel">,
): string {
  if (row.groupLabel && !isUnassignedDebtGroupKey(row.groupKey)) {
    return row.groupLabel;
  }
  return row.groupBy === "vehicle"
    ? t("v2.debts.noPlate", "Không biển số")
    : row.groupLabel || t("v2.debts.unassigned", "Chưa gắn");
}

const text = (v: string) => (
  <V2Text as="span" truncate>
    {v || "—"}
  </V2Text>
);

/** Cột bảng nhóm công nợ (phải thu hoặc phải trả). Khóa cột trùng khóa API. STT do bảng tự render. */
export function buildDebtGroupColumns(
  t: DebtTranslate,
  { direction, groupBy, openGroup }: DebtGroupColumnOptions,
): V2Column<DebtGroupRow>[] {
  const f = (k: string, fb: string) => t(`v2.debts.fields.${k}`, fb);
  const titleLabel = t(`v2.debts.groupBy.${groupBy}`, groupBy);
  const columns: V2Column<DebtGroupRow>[] = [
    {
      key: "groupLabel",
      ...headerFilter(titleLabel, { showBlankOption: true }),
      size: 200,
      mobileSlot: "title",
      cell: (row) => (
        <V2TableText
          text={debtGroupDisplayLabel(t, row)}
          onTextClick={() => openGroup(row)}
        />
      ),
    },
  ];
  if (groupBy !== "vehicle") {
    columns.push({
      key: "licensePlates",
      ...headerFilter(f("licensePlates", "Biển số"), { showBlankOption: true }),
      size: 180,
      mobileSlot: "subtitle",
      cell: (row) => text(row.licensePlates.join(", ")),
    });
  }
  if (groupBy !== "customer") {
    columns.push({
      key: "customerNames",
      ...headerFilter(f("customerNames", "Khách hàng"), {
        showBlankOption: true,
      }),
      size: 200,
      mobileSlot: groupBy === "vehicle" ? "subtitle" : "hidden",
      cell: (row) => text(row.customerNames),
    });
  }
  if (groupBy !== "party") {
    columns.push({
      key: "partyNames",
      ...headerFilter(f("partyNames", "Đối tượng"), { showBlankOption: true }),
      size: 200,
      mobileSlot: "hidden",
      cell: (row) => text(row.partyNames),
    });
  }
  return [
    ...columns,
    {
      key: "caseCount",
      ...headerFilter.qty(f("caseCount", "Số phiếu")),
      size: 90,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => <V2Text as="span">{row.caseCount}</V2Text>,
    },
    ...debtMoneyColumns<DebtGroupRow>(t, direction, true),
    ...DEBT_AGING_BUCKETS.map((b) =>
      debtAmountColumn<DebtGroupRow>(b, t(`v2.debts.aging.${b}`, b), {
        size: 130,
      }),
    ),
    {
      key: "latestDate",
      ...headerFilter.date(f("latestDate", "Ngày gần nhất")),
      size: 120,
      mobileSlot: "hidden",
      cell: (row) => <V2TableDateCell date={row.latestDate} />,
    },
  ];
}
