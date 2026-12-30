import type { V2BadgeVariantType } from "@/v2/shared/components/atoms/v2-badge";
import { garageVoucherContentLabel } from "../garage-case-vouchers";
import { settlementAction } from "./garageCaseSettlement.helper";
import type { GarageSettlementPermissions } from "./garageCaseSettlement.type";
import type {
  GarageReconciliationRow,
  GarageReconciliationStatus,
} from "./garageReconciliation.type";

type Translate = (key: string, options?: Record<string, unknown>) => string;

const KEY = "v2.garageCaseSettlement.reconcile";

/** Tên hạng mục thu chi ở cột đầu: bên trả, tên khoản mua ngoài, hoa hồng, hoặc nội dung phiếu. */
export function reconciliationItemLabel(
  { group, voucher, amount }: GarageReconciliationRow,
  t: Translate,
): string {
  const { line, kind } = group;
  if (line) {
    if (line.kind === "STOCK") return t(`${KEY}.item.STOCK`);
    if (line.partyType === "CUSTOMER" || line.partyType === "INSURER")
      return t(`${KEY}.item.${line.partyType}`);
    if (line.kind !== "COMMISSION" && line.partyName) return line.partyName;
    return t(`v2.garageCaseDebtInvoices.party.${line.partyType}`);
  }
  if (kind !== "OTHER_RECEIPT" && kind !== "OTHER_PAYMENT")
    return t(`${KEY}.item.${kind}`);
  if (!voucher || !("content" in voucher)) return t(`${KEY}.item.${kind}`);
  // Phần khác của phiếu thu khách, ví dụ phí gửi xe: tên hạng mục là ghi chú, không phải nội dung phiếu.
  if (voucher.otherNote && voucher.otherAmount >= (amount ?? 0))
    return voucher.otherNote;
  return (
    garageVoucherContentLabel(t, voucher.content) || t(`${KEY}.item.${kind}`)
  );
}

const WARNING: readonly GarageReconciliationStatus[] = [
  "NO_STATEMENT",
  "NO_INVOICE",
  "NOT_NETTED",
];

/** Một nhãn cho cả dòng: gộp mọi chỗ còn thiếu thành một câu, màu theo chỗ nặng nhất. */
export function reconciliationStatusLabel(
  { statuses, group }: GarageReconciliationRow,
  t: Translate,
): { text: string; variant: V2BadgeVariantType } {
  const missesBoth =
    statuses.includes("NO_STATEMENT") && statuses.includes("NO_INVOICE");
  const text = statuses
    .filter((status) => !(missesBoth && status === "NO_INVOICE"))
    .map((status) => {
      if (missesBoth && status === "NO_STATEMENT")
        return t(`${KEY}.status.NO_STATEMENT_INVOICE`);
      const side = status === "UNPAID" ? `.${group.direction}` : "";
      return t(`${KEY}.status.${status}${side}`);
    })
    .map((label, index) =>
      index ? label.charAt(0).toLowerCase() + label.slice(1) : label,
    )
    .join(", ");
  if (statuses.includes("REVIEW")) return { text, variant: "destructive" };
  if (statuses.some((s) => WARNING.includes(s)))
    return { text, variant: "warning" };
  return {
    text,
    variant: statuses.includes("MATCHED") ? "success" : "secondary",
  };
}

/** Việc của khoản đặt nút ở đúng một dòng: thu chi ở dòng còn nợ, bổ sung ở dòng đầu tiên còn thiếu. */
export function reconciliationRowAction(
  row: GarageReconciliationRow,
  can: GarageSettlementPermissions,
): "PAY" | "COMPLETE" | null {
  const { line, rows } = row.group;
  const action = line ? settlementAction(line, can) : null;
  if (!action) return null;
  const target =
    action === "PAY"
      ? rows.find((r) => r.unpaid)
      : rows.find((r) => r.statuses.some((s) => WARNING.includes(s)));
  return row === (target ?? rows[0]) ? action : null;
}
