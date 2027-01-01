import type {
  GarageCaseSettlementState,
  GarageSettlementOtherVoucher,
  GarageSettlementReference,
} from "./garageCaseSettlement.type";
import { debtGroup, mergeStatuses } from "./garageReconciliation.debt";
import {
  RECONCILE_TOLERANCE,
  newSlot,
  takeNetted,
  takeRest,
  type InvoicePoolItem,
} from "./garageReconciliation.pool";
import type {
  GarageReconciliation,
  GarageReconciliationGroup,
  GarageReconciliationRow,
  GarageReconciliationSection,
  GarageReconciliationSectionKind,
  GarageReconciliationStatus,
} from "./garageReconciliation.type";

type Kind = GarageReconciliationGroup["kind"];

/** Phiếu đã có tiền; phiếu chờ duyệt vẫn hiện nhưng chưa cộng vào tổng. */
const isPaid = (voucher: GarageSettlementOtherVoucher) =>
  voucher.status === "PAID";

const emptyGroup = (
  kind: Kind,
  due: number | null = null,
): GarageReconciliationGroup => ({
  key: kind,
  kind,
  direction: kind === "OTHER_PAYMENT" ? "PAYABLE" : "RECEIVABLE",
  due,
  settled: 0,
  remaining: 0,
  invoiced: null,
  missingInvoice: 0,
  rows: [],
});

const problemsOf = (
  voucher: GarageSettlementOtherVoucher,
): GarageReconciliationStatus[] => [
  ...(isPaid(voucher) ? [] : (["PENDING"] as const)),
  ...(voucher.needsStatement ? (["NO_STATEMENT"] as const) : []),
];

/** Thu, chi không trừ công nợ. */
function otherGroup(
  kind: "OTHER_RECEIPT" | "OTHER_PAYMENT",
  entries: { voucher: GarageSettlementOtherVoucher; amount: number }[],
): GarageReconciliationGroup {
  const group = emptyGroup(kind);
  group.rows = entries.map(({ voucher, amount }) => {
    const slot = newSlot(amount);
    takeNetted(slot, voucher, []);
    return {
      key: `${kind}:${voucher.id}`,
      group,
      voucher,
      amount,
      invoices: slot.invoices,
      statuses: mergeStatuses(
        problemsOf(voucher),
        slot.invoices.length ? [] : ["NO_INVOICE_NEEDED"],
      ),
    };
  });
  group.settled = entries
    .filter((e) => isPaid(e.voucher))
    .reduce((sum, e) => sum + e.amount, 0);
  return group;
}

/**
 * Phiếu không theo dõi công nợ: chia phiếu thu theo bên trả ghi trên phiếu, so với số phải thu của phiếu dịch vụ.
 * Hóa đơn chưa cấn chỉ ghép khi chắc bên: khớp đúng số tiền, hoặc phiếu chỉ có một bên trả.
 */
function referenceGroups(
  reference: GarageSettlementReference,
  receipts: GarageSettlementOtherVoucher[],
  canViewInvoices: boolean,
): GarageReconciliationGroup[] {
  const pool: InvoicePoolItem[] = reference.invoices.map((i) => ({
    id: i.id,
    code: i.code,
    left: i.amount,
    waiting: true,
  }));
  const tracked = reference.issuesInvoice || pool.length > 0;
  const sides = (["CUSTOMER", "INSURER"] as const).map((kind) => {
    const group = emptyGroup(
      kind,
      kind === "INSURER" ? reference.insurer : reference.customer,
    );
    const paid = receipts
      .filter((v) => (v.payerType === "BH") === (kind === "INSURER"))
      .map((voucher) => ({
        voucher,
        amount: voucher.amount - voucher.otherAmount,
      }))
      .filter((e) => e.amount > RECONCILE_TOLERANCE);
    const unpaid =
      (group.due ?? 0) - paid.reduce((sum, e) => sum + e.amount, 0);
    const entries = [
      ...paid,
      ...(unpaid > RECONCILE_TOLERANCE
        ? [{ voucher: null, amount: unpaid }]
        : []),
    ].map((entry) => ({ ...entry, slot: newSlot(entry.amount) }));
    return { group, entries };
  });
  for (const { entries } of sides)
    for (const { slot, voucher } of entries)
      if (voucher) takeNetted(slot, voucher, pool);

  const active = sides.filter((s) => s.group.due || s.entries.length);
  for (const { group, entries } of active) {
    const open = entries.reduce((sum, e) => sum + e.slot.open, 0);
    const fits = (amount: number) =>
      [open, group.due ?? 0, ...entries.map((e) => e.slot.open)].some(
        (target) => Math.abs(target - amount) <= RECONCILE_TOLERANCE,
      );
    const own =
      active.length === 1 ? pool : pool.filter((i) => i.left && fits(i.left));
    for (const { slot } of entries) takeRest(slot, own);
  }

  const groups = active.map(({ group, entries }) => {
    group.rows = entries.map(
      ({ voucher, amount, slot }): GarageReconciliationRow => ({
        key: `${group.key}:${voucher?.id ?? "unpaid"}`,
        group,
        voucher,
        amount,
        unpaid: !voucher,
        invoices: slot.invoices,
        statuses: mergeStatuses(
          voucher ? problemsOf(voucher) : ["UNPAID"],
          !canViewInvoices
            ? ["INVOICE_HIDDEN"]
            : !tracked
              ? ["NO_INVOICE_NEEDED"]
              : [
                  ...(slot.open > RECONCILE_TOLERANCE
                    ? (["NO_INVOICE"] as const)
                    : []),
                  ...(slot.waiting && voucher ? (["NOT_NETTED"] as const) : []),
                ],
        ),
      }),
    );
    group.settled = entries
      .filter((e) => e.voucher && isPaid(e.voucher))
      .reduce((sum, e) => sum + e.amount, 0);
    group.remaining = Math.max(0, (group.due ?? 0) - group.settled);
    return group;
  });

  const loose = emptyGroup("INVOICE");
  loose.rows = pool
    .filter((i) => i.left >= RECONCILE_TOLERANCE)
    .map(({ id, code, left }) => ({
      key: `INVOICE:${id}`,
      group: loose,
      voucher: null,
      amount: null,
      invoices: [{ id, code, amount: left, inCase: true }],
      statuses: ["NOT_NETTED"],
    }));
  return [...groups, loose];
}

const sectionOf = ({ kind, direction }: GarageReconciliationGroup) =>
  kind === "OTHER_RECEIPT" || kind === "OTHER_PAYMENT" ? kind : direction;

const SECTIONS: readonly GarageReconciliationSectionKind[] = [
  "RECEIVABLE",
  "PAYABLE",
  "OTHER_RECEIPT",
  "OTHER_PAYMENT",
];

const toSection = (
  kind: GarageReconciliationSectionKind,
  groups: GarageReconciliationGroup[],
): GarageReconciliationSection => {
  const own = groups.filter((g) => sectionOf(g) === kind);
  const sum = (pick: (g: GarageReconciliationGroup) => number | null) =>
    own.reduce((total, g) => total + (pick(g) ?? 0), 0);
  return {
    kind,
    rows: own.flatMap((g) => g.rows),
    due: sum((g) => g.due),
    settled: sum((g) => g.settled),
    remaining: sum((g) => g.remaining),
  };
};

/**
 * Ghép phiếu thu chi, sao kê, hóa đơn của phiếu dịch vụ thành từng dòng để đọc ngang, chia theo khoản. Đây là nơi
 * duy nhất quyết định tình trạng từng dòng.
 */
export function reconcileGarageCase(
  data: GarageCaseSettlementState,
): GarageReconciliation {
  const { lines, otherVouchers, reference } = data;
  const idle = (status: string) =>
    otherVouchers.filter((v) => v.status === status);
  const live = otherVouchers.filter(
    (v) => v.status !== "EXPECTED" && v.status !== "CANCELLED",
  );
  const receipts = live.filter((v) => v.voucherType === "RECEIPT");
  const debts = (direction: "RECEIVABLE" | "PAYABLE") =>
    lines
      .filter((l) => l.direction === direction)
      .map((l) => debtGroup(l, data));
  const groups = [
    ...debts("RECEIVABLE"),
    ...(reference
      ? referenceGroups(reference, receipts, data.canViewInvoices)
      : []),
    ...debts("PAYABLE"),
    otherGroup(
      "OTHER_RECEIPT",
      receipts
        .map((voucher) => ({
          voucher,
          amount: reference ? voucher.otherAmount : voucher.amount,
        }))
        .filter((e) => e.amount > 0),
    ),
    otherGroup(
      "OTHER_PAYMENT",
      live
        .filter((v) => v.voucherType === "PAYMENT")
        .map((voucher) => ({ voucher, amount: voucher.amount })),
    ),
  ].filter((g) => g.rows.length > 0);
  return {
    groups,
    sections: SECTIONS.map((kind) => toSection(kind, groups)),
    expected: idle("EXPECTED"),
    cancelled: idle("CANCELLED"),
  };
}
