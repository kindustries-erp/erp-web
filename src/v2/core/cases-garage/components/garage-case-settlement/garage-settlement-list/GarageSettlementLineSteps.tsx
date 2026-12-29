import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatDebtInvoiceMoney as money } from "../../garage-case-debt-invoices";
import {
  invoiceStatus,
  moneyStatus,
  statementStatus,
} from "../garageCaseSettlement.helper";
import type {
  GarageSettlementLine,
  GarageSettlementPermissions,
  GarageSettlementVoucher,
} from "../garageCaseSettlement.type";
import {
  GarageSettlementDoc,
  GarageSettlementStep,
} from "./GarageSettlementStep";

const KEY = "v2.garageCaseSettlement";

/** Chứng từ cần gỡ khỏi khoản. */
export type GarageSettlementReleaseTarget =
  | { kind: "statement"; voucher: GarageSettlementVoucher; code: string }
  | { kind: "voucher"; voucher: GarageSettlementVoucher; code: string }
  | { kind: "invoice"; allocationId: string; code: string };

/** Chứng từ mở xem được. */
export interface GarageSettlementDocumentRef {
  kind: "voucher" | "statement" | "invoice";
  id: string;
}

export interface GarageSettlementLineStepsProps {
  line: GarageSettlementLine;
  permissions: GarageSettlementPermissions;
  onRelease: (
    line: GarageSettlementLine,
    target: GarageSettlementReleaseTarget,
  ) => void;
  /** Trả hàm mở chứng từ; `undefined` là không có bản xem. */
  openDocument: (ref: GarageSettlementDocumentRef) => (() => void) | undefined;
}

/** Ba hàng Tiền, Sao kê, Hóa đơn của một khoản. Chưa có phiếu hoặc chỉ thu tiền mặt thì không có hàng Sao kê. */
export function GarageSettlementLineSteps({
  line,
  permissions,
  onRelease,
  openDocument,
}: GarageSettlementLineStepsProps) {
  const { t } = useV2Translation();
  const k = (key: string, options?: Record<string, unknown>) =>
    t(`${KEY}.${key}`, options);
  const invoice = invoiceStatus(line, t);
  const banked = line.vouchers.filter((v) => !v.isCash || v.statement);
  const open = (ref: GarageSettlementDocumentRef, code: string) => {
    const onOpen = openDocument(ref);
    return onOpen && { onOpen, openLabel: k("action.open", { code }) };
  };
  /** Nút gỡ của một chứng từ; không có quyền thì không có nút. */
  const remove = (
    allowed: boolean,
    label: string,
    target: GarageSettlementReleaseTarget,
  ) => ({
    removeLabel: k(`action.${label}`),
    onRemove: allowed ? () => onRelease(line, target) : undefined,
  });

  return (
    <>
      <GarageSettlementStep
        label={k("step.money")}
        status={moneyStatus(line, t)}
      >
        {line.vouchers.length > 0 &&
          line.vouchers.map((voucher) => (
            <GarageSettlementDoc
              key={voucher.id}
              code={voucher.code}
              detail={[
                money(voucher.amount),
                voucher.voucherAmount > voucher.amount &&
                  k("money.ofVoucher", {
                    amount: money(voucher.voucherAmount),
                  }),
                voucher.isCash && k("money.cash"),
              ]
                .filter(Boolean)
                .join(" · ")}
              {...open({ kind: "voucher", id: voucher.id }, voucher.code)}
              {...remove(permissions.cancel, "cancelVoucher", {
                kind: "voucher",
                voucher,
                code: voucher.code,
              })}
            />
          ))}
      </GarageSettlementStep>
      {banked.length > 0 && (
        <GarageSettlementStep
          label={k("step.statement")}
          status={statementStatus(line, t)}
        >
          {banked.some((v) => v.statement || v.statementHidden) &&
            banked.map((voucher) =>
              voucher.statement ? (
                <GarageSettlementDoc
                  key={voucher.id}
                  code={voucher.statement.code}
                  {...open(
                    { kind: "statement", id: voucher.statement.id },
                    voucher.statement.code,
                  )}
                  {...remove(permissions.statement, "release", {
                    kind: "statement",
                    voucher,
                    code: voucher.statement.code,
                  })}
                />
              ) : (
                voucher.statementHidden && (
                  <V2Text
                    key={voucher.id}
                    variant="caption"
                    color="muted"
                    className="leading-6"
                  >
                    {k("statement.hidden")}
                  </V2Text>
                )
              ),
            )}
        </GarageSettlementStep>
      )}
      {invoice && (
        <GarageSettlementStep label={k("step.invoice")} status={invoice}>
          {line.invoices.length + line.waitingInvoices.length > 0 && (
            <>
              {line.invoices.map((row) => (
                <GarageSettlementDoc
                  key={row.id}
                  code={row.code}
                  detail={[money(row.amount), row.blockedReason]
                    .filter(Boolean)
                    .join(" · ")}
                  {...open({ kind: "invoice", id: row.invoiceId }, row.code)}
                  {...remove(permissions.invoice, "release", {
                    kind: "invoice",
                    allocationId: row.id,
                    code: row.code,
                  })}
                />
              ))}
              {line.waitingInvoices.map((row) => (
                <GarageSettlementDoc
                  key={row.invoiceId}
                  code={row.code}
                  detail={`${money(row.amount)} · ${k("invoice.inCase")}`}
                  {...open({ kind: "invoice", id: row.invoiceId }, row.code)}
                />
              ))}
            </>
          )}
        </GarageSettlementStep>
      )}
    </>
  );
}
