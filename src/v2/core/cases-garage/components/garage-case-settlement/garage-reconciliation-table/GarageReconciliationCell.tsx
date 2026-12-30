import type * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatDebtInvoiceDate,
  formatDebtInvoiceMoney as money,
} from "../../garage-case-debt-invoices";
import {
  reconciliationItemLabel,
  reconciliationStatusLabel,
} from "../garageReconciliation.labels";
import type { GarageReconciliationRow } from "../garageReconciliation.type";
import { GarageReconciliationDoc } from "./GarageReconciliationDoc";
import { GarageReconciliationRowActions } from "./GarageReconciliationRowActions";
import type {
  GarageReconciliationActions,
  GarageReconciliationColumnId,
  GarageSettlementDocumentRef,
} from "./GarageReconciliationTable.type";

const KEY = "v2.garageCaseSettlement";

const Muted = ({ children }: { children: React.ReactNode }) => (
  <V2Text variant="caption" color="muted">
    {children}
  </V2Text>
);

/** Dòng tiền đã trừ nợ mà không có phiếu để hiện. */
const isDirect = ({ voucher, amount, unpaid }: GarageReconciliationRow) =>
  !voucher && !unpaid && amount !== null;

/** Ô có gì để đọc không; không có thì bảng hiện gạch ngang, điện thoại bỏ hẳn. */
export function hasReconciliationCell(
  column: GarageReconciliationColumnId,
  row: GarageReconciliationRow,
): boolean {
  const { voucher } = row;
  switch (column) {
    case "voucher":
      return !!voucher || isDirect(row);
    case "statement":
      return (
        !!voucher &&
        (!!voucher.statement ||
          voucher.statementHidden ||
          voucher.isCash ||
          voucher.needsStatement)
      );
    case "invoice":
      return row.invoices.length > 0 || row.statuses.includes("NO_INVOICE");
    default:
      return true;
  }
}

export interface GarageReconciliationCellProps extends GarageReconciliationActions {
  column: GarageReconciliationColumnId;
  row: GarageReconciliationRow;
}

/** Một ô của dòng đối soát, dùng chung cho bảng và điện thoại. */
export function GarageReconciliationCell({
  column,
  row,
  openDocument,
  ...actions
}: GarageReconciliationCellProps) {
  const { t } = useV2Translation();
  const k = (key: string, options?: Record<string, unknown>) =>
    t(`${KEY}.${key}`, options);
  const { voucher, group } = row;
  if (!hasReconciliationCell(column, row)) return <Muted>—</Muted>;

  const doc = (
    ref: GarageSettlementDocumentRef,
    details: (string | false | null | undefined)[] = [],
  ) => (
    <GarageReconciliationDoc
      key={`${ref.kind}:${ref.id}`}
      code={ref.code}
      detail={details.filter(Boolean).join(" · ")}
      stacked
      onOpen={openDocument(ref)}
      openLabel={k("action.open", { code: ref.code })}
    />
  );

  switch (column) {
    case "item": {
      const continued = group.rows[0] !== row;
      return (
        <V2Text
          variant="body-sm"
          weight={continued ? "normal" : "semibold"}
          color={continued ? "muted" : undefined}
          className="break-words"
        >
          {reconciliationItemLabel(row, t)}
        </V2Text>
      );
    }
    case "amount":
      return (
        <V2Text
          variant="body-sm"
          color={row.unpaid ? "muted" : undefined}
          className="whitespace-nowrap tabular-nums"
        >
          {row.amount === null ? "—" : money(row.amount)}
        </V2Text>
      );
    case "voucher":
      if (!voucher) return <Muted>{k("reconcile.direct")}</Muted>;
      return doc({ kind: "voucher", id: voucher.id, code: voucher.code }, [
        voucher.date && formatDebtInvoiceDate(voucher.date),
        "otherNote" in voucher &&
          voucher.otherNote !== reconciliationItemLabel(row, t) &&
          voucher.otherNote,
        voucher.voucherAmount > (row.amount ?? 0) &&
          k("money.ofVoucher", { amount: money(voucher.voucherAmount) }),
      ]);
    case "statement":
      if (voucher?.statement) {
        const { id, code, source } = voucher.statement;
        return doc({ kind: "statement", id, code, source });
      }
      if (voucher?.statementHidden)
        return <Muted>{k("reconcile.statementHidden")}</Muted>;
      return (
        <Muted>
          {k(voucher?.isCash ? "reconcile.cash" : "reconcile.none")}
        </Muted>
      );
    case "invoice":
      if (!row.invoices.length) return <Muted>{k("reconcile.none")}</Muted>;
      return (
        <V2Stack gap="xs" className="min-w-0">
          {row.invoices.map(({ id, code, amount, inCase, blockedReason }) =>
            doc({ kind: "invoice", id, code }, [
              // Hóa đơn đủ đúng số tiền của dòng thì không lặp lại số.
              (amount !== row.amount || !inCase) && money(amount),
              !inCase && k("reconcile.outsideCase"),
              blockedReason,
            ]),
          )}
        </V2Stack>
      );
    case "status": {
      const { text, variant } = reconciliationStatusLabel(row, t);
      return (
        <V2Badge
          size="sm"
          variant={variant}
          className="h-auto whitespace-normal text-left"
        >
          {text}
        </V2Badge>
      );
    }
    default:
      return <GarageReconciliationRowActions row={row} {...actions} />;
  }
}
