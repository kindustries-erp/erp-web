import type * as React from "react";
import {
  V2Badge,
  type V2BadgeVariantType,
} from "@/v2/shared/components/atoms/v2-badge";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatDebtInvoiceDate,
  formatDebtInvoiceMoney as money,
} from "../../garage-case-debt-invoices";
import { garageVoucherContentLabel } from "../../garage-case-vouchers";
import type {
  GarageReconciliationRow,
  GarageReconciliationStatus,
} from "../garageReconciliation.type";
import { GarageReconciliationDoc } from "./GarageReconciliationDoc";
import type {
  GarageReconciliationActions,
  GarageReconciliationColumnId,
  GarageSettlementDocumentRef,
  GarageSettlementReleaseTarget,
} from "./GarageReconciliationTable.type";

const KEY = "v2.garageCaseSettlement";

const VARIANT: Record<GarageReconciliationStatus, V2BadgeVariantType> = {
  MATCHED: "success",
  NO_STATEMENT: "warning",
  NO_INVOICE: "warning",
  NOT_NETTED: "warning",
  REVIEW: "destructive",
  UNPAID: "secondary",
  PENDING: "secondary",
  NO_INVOICE_NEEDED: "secondary",
  INVOICE_HIDDEN: "secondary",
  STOCK: "secondary",
};

const Muted = ({ children }: { children: React.ReactNode }) => (
  <V2Text variant="caption" color="muted">
    {children}
  </V2Text>
);

/** Chữ thay cho hóa đơn khi dòng không có hóa đơn nào. */
function emptyInvoiceKey({ group, statuses }: GarageReconciliationRow) {
  if (group.line?.kind === "STOCK") return "reconcile.status.STOCK";
  return `reconcile.${statuses.includes("NO_INVOICE") ? "none" : "notApplicable"}`;
}

export interface GarageReconciliationCellProps extends GarageReconciliationActions {
  column: GarageReconciliationColumnId;
  row: GarageReconciliationRow;
}

/** Một ô của dòng đối soát, dùng chung cho bảng và thẻ trên điện thoại. */
export function GarageReconciliationCell({
  column,
  row,
  permissions,
  onRelease,
  openDocument,
}: GarageReconciliationCellProps) {
  const { t } = useV2Translation();
  const k = (key: string, options?: Record<string, unknown>) =>
    t(`${KEY}.${key}`, options);
  const { voucher, group } = row;

  const doc = (
    ref: GarageSettlementDocumentRef,
    detail: string,
    removal?: { label: string; target: GarageSettlementReleaseTarget },
  ) => {
    const { line } = group;
    return (
      <GarageReconciliationDoc
        key={`${ref.kind}:${ref.id}`}
        code={ref.code}
        detail={detail}
        stacked={ref.kind === "voucher"}
        onOpen={openDocument(ref)}
        openLabel={k("action.open", { code: ref.code })}
        removeLabel={removal && k(`action.${removal.label}`)}
        onRemove={line && removal && (() => onRelease(line, removal.target))}
      />
    );
  };

  switch (column) {
    case "voucher": {
      if (!voucher)
        return (
          <Muted>{row.amount === null ? "—" : k("reconcile.direct")}</Muted>
        );
      const content =
        "content" in voucher
          ? [garageVoucherContentLabel(t, voucher.content), voucher.otherNote]
          : [];
      const detail = [
        voucher.date && formatDebtInvoiceDate(voucher.date),
        ...content,
        voucher.voucherAmount > voucher.amount &&
          k("money.ofVoucher", { amount: money(voucher.voucherAmount) }),
      ];
      return doc(
        { kind: "voucher", id: voucher.id, code: voucher.code },
        detail.filter(Boolean).join(" · "),
        permissions.cancel
          ? {
              label: "cancelVoucher",
              target: { kind: "voucher", voucher, code: voucher.code },
            }
          : undefined,
      );
    }
    case "statement": {
      if (voucher?.statement) {
        const { id, code, source } = voucher.statement;
        return doc(
          { kind: "statement", id, code, source },
          "",
          permissions.statement
            ? {
                label: "release",
                target: { kind: "statement", voucher, code },
              }
            : undefined,
        );
      }
      if (voucher?.statementHidden)
        return <Muted>{k("reconcile.statementHidden")}</Muted>;
      return (
        <Muted>
          {voucher?.isCash
            ? k("reconcile.cash")
            : voucher?.needsStatement
              ? k("reconcile.none")
              : "—"}
        </Muted>
      );
    }
    case "invoice":
      if (!row.invoices.length) return <Muted>{k(emptyInvoiceKey(row))}</Muted>;
      return (
        <V2Stack gap="xs" className="min-w-0">
          {row.invoices.map((invoice) =>
            doc(
              { kind: "invoice", id: invoice.id, code: invoice.code },
              [
                money(invoice.amount),
                !invoice.inCase && k("reconcile.outsideCase"),
                invoice.blockedReason,
              ]
                .filter(Boolean)
                .join(" · "),
              permissions.invoice && invoice.allocationId
                ? {
                    label: "release",
                    target: {
                      kind: "invoice",
                      allocationId: invoice.allocationId,
                      code: invoice.code,
                    },
                  }
                : undefined,
            ),
          )}
        </V2Stack>
      );
    case "amount":
      return (
        <V2Text variant="body-sm" className="whitespace-nowrap tabular-nums">
          {row.amount === null ? "—" : money(row.amount)}
        </V2Text>
      );
    default:
      return (
        <div className="flex flex-wrap gap-1">
          {row.statuses.map((status) => (
            <V2Badge key={status} size="sm" variant={VARIANT[status]}>
              {k(
                status === "UNPAID"
                  ? `reconcile.status.UNPAID.${group.direction}`
                  : `reconcile.status.${status}`,
              )}
            </V2Badge>
          ))}
        </div>
      );
  }
}
