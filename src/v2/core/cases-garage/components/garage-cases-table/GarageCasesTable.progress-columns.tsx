import { headerFilter } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import {
  GarageCaseColumnKey as Key,
  type GarageCaseColumnContext,
} from "./GarageCaseColumns.type";
import { GarageCaseAmountNote } from "./garage-case-amount-note";
import { GarageCaseAmountText } from "./garage-case-amount-text";
import { GarageCaseProgressCell } from "./garage-case-progress-cell";

const RECEIVABLE_TINT = "bg-success-bg";
const PAYABLE_TINT = "bg-warning-bg";

const balanceTone = (value: number | null) =>
  value === 0 ? "positive" : "pending";

/** Phải thu, đã thu, còn thu và phải trả, còn trả. Số dư do API tính, web không tự trừ. */
export function buildGarageCaseProgressColumns({
  t,
}: GarageCaseColumnContext): V2Column<GarageCaseListItem>[] {
  const column = (
    key: Key,
    fallback: string,
    tint: string,
    cell: V2Column<GarageCaseListItem>["cell"],
    over: Partial<V2Column<GarageCaseListItem>> = {},
  ): V2Column<GarageCaseListItem> => ({
    key,
    ...headerFilter.amount(t(`v2.garageCases.columns.${key}`, fallback), {
      showBlankOption: true,
    }),
    size: 140,
    align: TableColumnAlign.RIGHT,
    className: tint,
    mobileSlot: "hidden",
    summary: { variant: "amount" },
    cell,
    ...over,
  });
  const split = (
    key: Key.CUSTOMER_RECEIVABLE | Key.INSURER_RECEIVABLE,
    fallback: string,
  ) =>
    column(key, fallback, RECEIVABLE_TINT, (row) => (
      <GarageCaseAmountText value={row[key]} hideZero />
    ));

  return [
    split(Key.CUSTOMER_RECEIVABLE, "Phải thu KH"),
    split(Key.INSURER_RECEIVABLE, "Phải thu BH"),
    column(
      Key.RECEIVABLE_PROGRESS,
      "Tổng phải thu",
      RECEIVABLE_TINT,
      (row) => (
        <GarageCaseAmountNote
          noteKey="unassignedCommissionNote"
          noteFallback="HH chung chưa phân bên {{amount}}"
          noteAmount={row.unassignedCommissionAmount}
        >
          <GarageCaseProgressCell
            kind="receivable"
            total={row.totalAmountWithTax}
            paid={row.paidAmount ?? 0}
            balance={row.outstandingAmount}
          />
        </GarageCaseAmountNote>
      ),
      { size: 180, mobileSlot: "meta" },
    ),
    column(Key.OUTSTANDING, "Còn phải thu", RECEIVABLE_TINT, (row) => (
      <GarageCaseAmountText
        value={row.outstandingAmount}
        tone={balanceTone(row.outstandingAmount)}
      />
    )),
    column(
      Key.PAYABLE_PROGRESS,
      "Tổng phải trả",
      PAYABLE_TINT,
      (row) => (
        <GarageCaseProgressCell
          kind="payable"
          total={row.payableAmount}
          paid={row.paidOutAmount}
          balance={row.remainingPayable}
        />
      ),
      {
        size: 180,
        // Record không có field `costProgress`: cộng theo số phải trả khi API chưa trả số tổng.
        summary: { variant: "amount", accessor: (row) => row.payableAmount },
      },
    ),
    column(Key.REMAINING_PAYABLE, "Còn phải trả", PAYABLE_TINT, (row) => (
      <GarageCaseAmountNote
        noteKey="supplierExcessNote"
        noteFallback="Chi vượt NCC {{amount}}"
        noteAmount={row.supplierExcessAmount}
      >
        <GarageCaseAmountText
          value={row.remainingPayable}
          tone={balanceTone(row.remainingPayable)}
        />
      </GarageCaseAmountNote>
    )),
  ];
}
