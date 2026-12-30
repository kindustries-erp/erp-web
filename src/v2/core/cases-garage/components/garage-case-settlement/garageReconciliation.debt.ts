import type {
  GarageCaseSettlementState,
  GarageSettlementLine,
} from "./garageCaseSettlement.type";
import {
  RECONCILE_TOLERANCE,
  newSlot,
  takeNetted,
  takeRest,
  type InvoicePoolItem,
  type InvoiceSlot,
} from "./garageReconciliation.pool";
import type {
  GarageReconciliationGroup,
  GarageReconciliationRow,
  GarageReconciliationStatus,
} from "./garageReconciliation.type";

const poolOf = (line: GarageSettlementLine): InvoicePoolItem[] => [
  ...line.invoices.map((i) => ({
    id: i.invoiceId,
    code: i.code,
    left: i.amount,
    waiting: false,
    allocationId: i.id,
    blockedReason: i.blockedReason,
  })),
  ...line.waitingInvoices.map((i) => ({
    id: i.invoiceId,
    code: i.code,
    left: i.amount,
    waiting: true,
  })),
];

/** Khoản có theo dõi hóa đơn. Phiếu không xuất hóa đơn thì không, trừ khi đã có hóa đơn chờ cấn. */
const tracksInvoice = (line: GarageSettlementLine) =>
  line.kind === "INVOICE" &&
  (line.invoiceStatus !== "NOT_ISSUED" || line.waitingInvoices.length > 0);

/** Phần hóa đơn của dòng tiền: thiếu, chưa cấn, cần xem lại, hay không cần. */
function invoiceStatuses(
  line: GarageSettlementLine,
  slot: InvoiceSlot,
  canViewInvoices: boolean,
  hasStatement: boolean,
): GarageReconciliationStatus[] {
  if (line.kind === "STOCK") return ["STOCK"];
  if (!tracksInvoice(line)) return ["NO_INVOICE_NEEDED"];
  if (!canViewInvoices) return ["INVOICE_HIDDEN"];
  const found: GarageReconciliationStatus[] = [];
  if (line.invoiceStatus === "REVIEW") found.push("REVIEW");
  if (
    slot.open > RECONCILE_TOLERANCE &&
    line.missingInvoice > RECONCILE_TOLERANCE
  )
    found.push("NO_INVOICE");
  const canNet = line.todo.includes("NETTING") && hasStatement;
  if (slot.waiting || (slot.unnetted && canNet)) found.push("NOT_NETTED");
  return found;
}

/** Nhãn chỉ để biết, không phải việc còn thiếu. */
const INFORMATIVE: readonly GarageReconciliationStatus[] = [
  "NO_INVOICE_NEEDED",
  "STOCK",
];

/** Bỏ nhãn chỉ để biết khi dòng còn việc phải làm; không có gì thì là khớp. */
export function mergeStatuses(
  problems: GarageReconciliationStatus[],
  invoice: GarageReconciliationStatus[],
): GarageReconciliationStatus[] {
  if (problems.length && INFORMATIVE.includes(invoice[0])) return problems;
  const all = [...problems, ...invoice];
  return all.length ? all : ["MATCHED"];
}

/** Một khoản nợ: mỗi phiếu thu chi một dòng, phần còn nợ một dòng, hóa đơn dư ra là dòng riêng. */
export function debtGroup(
  line: GarageSettlementLine,
  { canViewInvoices }: Pick<GarageCaseSettlementState, "canViewInvoices">,
): GarageReconciliationGroup {
  const tracked = tracksInvoice(line) && canViewInvoices;
  const group: GarageReconciliationGroup = {
    key: line.debtId,
    kind: "DEBT",
    direction: line.direction,
    line,
    due: line.originalAmount,
    settled: line.settledAmount,
    remaining: line.outstanding,
    invoiced: tracked ? line.invoicedAmount : null,
    missingInvoice: tracked ? line.missingInvoice : 0,
    rows: [],
  };
  const pool = poolOf(line);
  const paid = line.vouchers.reduce((sum, v) => sum + v.amount, 0);
  const direct = line.settledAmount - paid;
  const money = [
    ...line.vouchers.map((voucher) => ({ voucher, amount: voucher.amount })),
    // Cấn trừ công nợ, hoặc phiếu mà người xem không có quyền thấy.
    ...(direct > RECONCILE_TOLERANCE
      ? [{ voucher: null, amount: direct }]
      : []),
  ].map((entry) => ({ ...entry, slot: newSlot(entry.amount) }));

  for (const { voucher, slot } of money)
    if (voucher) takeNetted(slot, voucher, pool);
  for (const { slot } of money) takeRest(slot, pool);

  const rows: GarageReconciliationRow[] = money.map(
    ({ voucher, amount, slot }) => ({
      key: `${line.debtId}:${voucher?.id ?? "direct"}`,
      group,
      voucher,
      amount,
      invoices: slot.invoices,
      statuses: mergeStatuses(
        voucher?.needsStatement ? ["NO_STATEMENT"] : [],
        invoiceStatuses(line, slot, canViewInvoices, !!voucher?.statement),
      ),
    }),
  );
  markNetting(line, rows);

  if (line.outstanding > RECONCILE_TOLERANCE) {
    const slot = newSlot(line.outstanding);
    takeRest(slot, pool);
    rows.push({
      key: `${line.debtId}:unpaid`,
      group,
      voucher: null,
      amount: line.outstanding,
      unpaid: true,
      invoices: slot.invoices,
      statuses: mergeStatuses(
        line.kind === "STOCK" ? [] : ["UNPAID"],
        invoiceStatuses(line, slot, canViewInvoices, false),
      ),
    });
  }
  for (const item of pool.filter((p) => p.left >= RECONCILE_TOLERANCE)) {
    const { id, code, left, waiting, allocationId, blockedReason } = item;
    rows.push({
      key: `${line.debtId}:invoice:${id}`,
      group,
      voucher: null,
      amount: null,
      invoices: [
        { id, code, amount: left, inCase: true, allocationId, blockedReason },
      ],
      statuses: mergeStatuses(
        line.invoiceStatus === "REVIEW" ? ["REVIEW"] : [],
        waiting ? ["NOT_NETTED"] : [],
      ),
    });
  }
  group.rows = rows;
  return group;
}

/** API báo khoản còn cấn được mà ghép theo số tiền không chỉ ra dòng nào: đánh dấu dòng có sao kê đầu tiên. */
function markNetting(
  line: GarageSettlementLine,
  rows: GarageReconciliationRow[],
) {
  if (!line.todo.includes("NETTING")) return;
  if (rows.some((r) => r.statuses.includes("NOT_NETTED"))) return;
  const row = rows.find((r) => r.voucher?.statement);
  if (!row) return;
  row.statuses = [...row.statuses.filter((s) => s !== "MATCHED"), "NOT_NETTED"];
}
