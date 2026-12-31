import { headerFilter } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import {
  GarageCaseColumnKey as Key,
  type GarageCaseColumnContext,
  type GarageCasePaymentScope,
} from "./GarageCaseColumns.type";
import { GarageCaseAmountNote } from "./garage-case-amount-note";
import { GarageCaseAmountText } from "./garage-case-amount-text";
import {
  garageCasePaymentStatusFilter,
  type GarageCasePaymentStatusKind,
} from "./garageCasePaymentStatus.options";
import { GarageCaseOutstandingCell } from "./garage-case-outstanding-cell";
import { GarageCaseProgressCell } from "./garage-case-progress-cell";
import { buildGarageCasePayableSplitColumns } from "./GarageCasesTable.payable-columns";
import {
  PAYABLE_SOFT_TINT,
  PAYABLE_TINT,
  RECEIVABLE_SOFT_TINT,
  RECEIVABLE_TINT,
} from "./garageCaseTint";

const balanceTone = (value: number | null) =>
  value === 0 ? "positive" : "pending";

/**
 * Phải thu KH/BH, tổng phải thu, còn thu, 4 cột tách phải trả, tổng phải trả, còn trả. Ô phải thu và ô Tổng
 * phải trả hiện số tổng, dưới là còn lại; dòng tổng cũng vậy. Bấm ô mở popup phiếu thu chi. Số dư do API
 * tính, web không tự trừ. Cột tổng nền đậm, cột khác trong nhóm nền nhạt (`garageCaseTint`).
 */
export function buildGarageCaseProgressColumns({
  t,
  renderPaymentDetails,
}: GarageCaseColumnContext): V2Column<GarageCaseListItem>[] {
  const column = (
    key: Key,
    fallback: string,
    tint: string,
    cell: V2Column<GarageCaseListItem>["cell"],
    over: Partial<V2Column<GarageCaseListItem>> = {},
    status?: GarageCasePaymentStatusKind,
  ): V2Column<GarageCaseListItem> => ({
    key,
    ...headerFilter.amount(t(`v2.garageCases.columns.${key}`, fallback), {
      showBlankOption: true,
      linkedSelect: status && garageCasePaymentStatusFilter(t, status),
    }),
    size: 140,
    align: TableColumnAlign.RIGHT,
    className: tint,
    mobileSlot: "hidden",
    summary: { variant: "amount" },
    cell,
    ...over,
  });
  /** Dòng tổng: số còn lại dưới số tổng, do API cộng. */
  const remaining = (apiKey: string) => ({
    apiKey,
    label: t("v2.garageCases.progress.remaining", "Còn"),
  });
  const details = (row: GarageCaseListItem, scope: GarageCasePaymentScope) =>
    renderPaymentDetails?.(row, scope);
  const party = (
    key: Key.CUSTOMER_RECEIVABLE | Key.INSURER_RECEIVABLE,
    fallback: string,
    [balanceKey, status]: [string, GarageCasePaymentStatusKind],
    pick: (
      row: GarageCaseListItem,
    ) => [number | null, number, number | null, GarageCasePaymentScope],
  ) =>
    column(
      key,
      fallback,
      RECEIVABLE_SOFT_TINT,
      (row) => {
        const [total, paid, balance, scope] = pick(row);
        return (
          <GarageCaseProgressCell
            kind="receivable"
            total={total || null}
            paid={paid}
            balance={total ? balance : null}
            details={paid > 0 ? details(row, scope) : undefined}
          />
        );
      },
      {
        size: 170,
        summary: { variant: "amount", secondary: remaining(balanceKey) },
      },
      status,
    );

  return [
    party(
      Key.CUSTOMER_RECEIVABLE,
      "Phải thu KH",
      ["customerOutstandingAmount", "customer"],
      (row) => [
        row.customerReceivableAmount,
        row.customerPaidAmount ?? 0,
        row.customerOutstandingAmount ?? null,
        "customer",
      ],
    ),
    party(
      Key.INSURER_RECEIVABLE,
      "Phải thu BH",
      ["insurerOutstandingAmount", "insurer"],
      (row) => [
        row.insurerReceivableAmount,
        row.insurerPaidAmount ?? 0,
        row.insurerOutstandingAmount ?? null,
        "insurer",
      ],
    ),
    column(
      Key.RECEIVABLE_PROGRESS,
      "Tổng phải thu",
      RECEIVABLE_TINT,
      (row) => (
        <GarageCaseAmountNote
          noteKey="unassignedCommissionNote"
          noteFallback="Nội bộ thanh toán chưa phân bên {{amount}}"
          noteAmount={row.unassignedCommissionAmount}
        >
          <GarageCaseProgressCell
            kind="receivable"
            total={row.totalAmountWithTax}
            paid={row.paidAmount ?? 0}
            balance={row.outstandingAmount}
            details={row.paidAmount ? details(row, "receivable") : undefined}
          />
        </GarageCaseAmountNote>
      ),
      {
        size: 180,
        mobileSlot: "meta",
        summary: { variant: "amount", secondary: remaining(Key.OUTSTANDING) },
      },
      "receivable",
    ),
    column(Key.OUTSTANDING, "Còn phải thu", RECEIVABLE_SOFT_TINT, (row) => (
      <GarageCaseOutstandingCell item={row} />
    )),
    ...buildGarageCasePayableSplitColumns({ t }),
    column(
      Key.PAYABLE_PROGRESS,
      "Tổng phải trả",
      PAYABLE_TINT,
      (row) => (
        <GarageCaseAmountNote
          noteKey="supplierExcessNote"
          noteFallback="Chi vượt NCC {{amount}}"
          noteAmount={row.supplierExcessAmount}
        >
          <GarageCaseProgressCell
            kind="payable"
            total={row.payableAmount}
            paid={row.paidOutAmount}
            balance={row.remainingPayable}
            details={row.paidOutAmount ? details(row, "payable") : undefined}
          />
        </GarageCaseAmountNote>
      ),
      {
        size: 180,
        // Record không có field `costProgress`: cộng theo số phải trả khi API chưa trả số tổng.
        summary: {
          variant: "amount",
          accessor: (row) => row.payableAmount,
          secondary: remaining(Key.REMAINING_PAYABLE),
        },
      },
      "payable",
    ),
    column(Key.REMAINING_PAYABLE, "Còn phải trả", PAYABLE_SOFT_TINT, (row) => (
      <GarageCaseAmountText
        value={row.remainingPayable}
        tone={balanceTone(row.remainingPayable)}
      />
    )),
  ];
}
