import { V2TableText, V2Text, type V2Column } from "@/v2/shared/components";
import { V2TableDateCell } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import type {
  DebtDirection,
  DebtGroupCaseRow,
} from "../../../domain/types/debtGroup.types";
import { debtMoneyColumns, type DebtTranslate } from "./debtTable.amounts";

export interface DebtCaseColumnOptions {
  direction: DebtDirection;
  /** Mở phiếu (vụ việc); không truyền thì số phiếu là chữ thường */
  openCase?: (row: DebtGroupCaseRow) => void;
}

const text = (v: string) => (
  <V2Text as="span" truncate>
    {v || "—"}
  </V2Text>
);

/** Cột bảng phiếu trong một nhóm công nợ. Khóa cột trùng khóa API `.../cases`. */
export function buildDebtCaseColumns(
  t: DebtTranslate,
  { direction, openCase }: DebtCaseColumnOptions,
): V2Column<DebtGroupCaseRow>[] {
  const f = (k: string, fb: string) => t(`v2.debts.fields.${k}`, fb);
  return [
    {
      key: "caseCode",
      ...headerFilter(f("caseCode", "Số phiếu")),
      size: 140,
      mobileSlot: "title",
      cell: (row) =>
        openCase && row.caseId ? (
          <V2TableText text={row.caseCode} onTextClick={() => openCase(row)} />
        ) : (
          text(row.caseCode)
        ),
    },
    {
      key: "licensePlate",
      ...headerFilter(f("licensePlates", "Biển số"), { showBlankOption: true }),
      size: 120,
      mobileSlot: "subtitle",
      cell: (row) => text(row.licensePlate),
    },
    {
      key: "customerName",
      ...headerFilter(f("customerNames", "Khách hàng"), {
        showBlankOption: true,
      }),
      size: 180,
      mobileSlot: "hidden",
      cell: (row) => text(row.customerName),
    },
    {
      key: "partyNames",
      ...headerFilter(f("partyNames", "Đối tượng"), { showBlankOption: true }),
      size: 180,
      mobileSlot: "hidden",
      cell: (row) => text(row.partyNames),
    },
    {
      key: "statusName",
      ...headerFilter(f("statusName", "Trạng thái")),
      size: 140,
      mobileSlot: "hidden",
      cell: (row) => text(row.statusName),
    },
    {
      key: "oldestDate",
      ...headerFilter.date(f("completionDate", "Ngày tính nợ")),
      size: 120,
      mobileSlot: "hidden",
      cell: (row) => <V2TableDateCell date={row.oldestDate} />,
    },
    ...debtMoneyColumns<DebtGroupCaseRow>(t, direction, false),
  ];
}
