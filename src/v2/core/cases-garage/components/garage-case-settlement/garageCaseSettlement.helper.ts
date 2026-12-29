import type { V2BadgeVariantType } from "@/v2/shared/components/atoms/v2-badge";
import {
  formatDebtInvoiceMoney,
  garageDebtInvoicePartyLabel,
} from "../garage-case-debt-invoices";
import type {
  GarageSettlementEffect,
  GarageSettlementLine,
  GarageSettlementPermissions,
  GarageSettlementResult,
} from "./garageCaseSettlement.type";

type Translate = (key: string, options?: Record<string, unknown>) => string;

const KEY = "v2.garageCaseSettlement";
const money = formatDebtInvoiceMoney;

export const settlementPartyLabel = (
  line: Pick<GarageSettlementLine, "partyType" | "partyName" | "invoiceStatus">,
  t: Translate,
): string =>
  garageDebtInvoicePartyLabel({ ...line, status: line.invoiceStatus }, t);

/** Nút của khoản: chỉ tính việc người xem làm được. `null` là không có nút. */
export function settlementAction(
  { todo }: GarageSettlementLine,
  can: GarageSettlementPermissions,
): "PAY" | "COMPLETE" | null {
  if (todo.includes("PAY") && can.pay) return "PAY";
  const doable =
    (todo.includes("STATEMENT") && can.statement) ||
    (todo.includes("INVOICE") && can.invoice) ||
    (todo.includes("NETTING") && can.net);
  return doable ? "COMPLETE" : null;
}

export interface SettlementStepStatus {
  label: string;
  variant: V2BadgeVariantType;
}

export function moneyStatus(
  line: GarageSettlementLine,
  t: Translate,
): SettlementStepStatus {
  const k = (name: string, options?: Record<string, unknown>) =>
    t(`${KEY}.money.${name}.${line.direction}`, options);
  if (!line.todo.includes("PAY"))
    return { label: k("full"), variant: "success" };
  return {
    label:
      line.settledAmount > 0
        ? k("left", { amount: money(line.outstanding) })
        : k("none"),
    variant: "warning",
  };
}

/** Hàng Sao kê của khoản đã có phiếu qua ngân hàng. */
export function statementStatus(
  line: GarageSettlementLine,
  t: Translate,
): SettlementStepStatus {
  const name = line.vouchers.some((v) => v.needsStatement)
    ? "missing"
    : line.todo.includes("NETTING")
      ? "notNetted"
      : "linked";
  return {
    label: t(`${KEY}.statement.${name}`),
    variant: name === "linked" ? "success" : "warning",
  };
}

/** `null` là khoản không theo dõi hóa đơn (hoa hồng). */
export function invoiceStatus(
  line: GarageSettlementLine,
  t: Translate,
): SettlementStepStatus | null {
  const k = (name: string, options?: Record<string, unknown>) =>
    t(`${KEY}.invoice.${name}`, options);
  switch (line.invoiceStatus) {
    case "STOCK":
    case "COMMISSION":
      return null;
    case "FULL":
      return { label: k("full"), variant: "success" };
    case "REVIEW":
      return { label: k("review"), variant: "destructive" };
    default:
      break;
  }
  if (line.waitingInvoices.length)
    return { label: k("waiting"), variant: "warning" };
  if (line.invoiceStatus === "NOT_ISSUED")
    return { label: k("notIssued"), variant: "secondary" };
  return line.invoicedAmount > 0
    ? {
        label: k("missing", { amount: money(line.missingInvoice) }),
        variant: "warning",
      }
    : { label: k("none"), variant: "warning" };
}

function effectText(
  effect: GarageSettlementEffect,
  direction: GarageSettlementLine["direction"],
  t: Translate,
): string {
  const amount = "amount" in effect ? money(effect.amount) : "";
  if (effect.type === "VOUCHER_CREATED") {
    const how = effect.statementCode ? "statement" : "cash";
    return t(`${KEY}.effect.VOUCHER_CREATED.${direction}.${how}`, {
      amount,
      statement: effect.statementCode,
    });
  }
  const text = t(`${KEY}.effect.${effect.type}`, { ...effect, amount });
  return "otherDebts" in effect && effect.otherDebts > 0
    ? `${text}. ${t(`${KEY}.effect.otherDebts`, { count: effect.otherDebts })}`
    : text;
}

/** Danh sách "Khi bấm Lưu" / "Khi xác nhận", dựng từ kết quả chạy thử của API; dòng cuối là tác động tới công nợ. */
export function settlementEffectTexts(
  result: GarageSettlementResult,
  direction: GarageSettlementLine["direction"],
  t: Translate,
): string[] {
  const { outstandingBefore: before, outstandingAfter: after } = result;
  const debt =
    after === before
      ? t(`${KEY}.effect.debtSame`)
      : after > before
        ? t(`${KEY}.effect.debtUp`, { amount: money(after - before) })
        : t(`${KEY}.effect.debtLeft`, { amount: money(Math.max(0, after)) });
  return [...result.effects.map((e) => effectText(e, direction, t)), debt];
}
