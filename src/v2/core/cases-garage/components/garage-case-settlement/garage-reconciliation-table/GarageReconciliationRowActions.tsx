import { MoreHorizontal } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import {
  V2Dropdown,
  type V2DropdownItem,
} from "@/v2/shared/components/molecules/v2-dropdown";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { settlementPartyLabel } from "../garageCaseSettlement.helper";
import { reconciliationRowAction } from "../garageReconciliation.labels";
import type { GarageReconciliationRow } from "../garageReconciliation.type";
import type {
  GarageReconciliationRowActionsHandlers,
  GarageSettlementReleaseTarget,
} from "./GarageReconciliationTable.type";

const KEY = "v2.garageCaseSettlement.action";

export interface GarageReconciliationRowActionsProps extends GarageReconciliationRowActionsHandlers {
  row: GarageReconciliationRow;
}

/** Cuối dòng: một nút cho việc cần làm, và menu gỡ chứng từ, hủy phiếu. Dòng ngoài công nợ không có thao tác. */
export function GarageReconciliationRowActions({
  row,
  permissions,
  onAction,
  onRelease,
}: GarageReconciliationRowActionsProps) {
  const { t } = useV2Translation();
  const { voucher, invoices, group } = row;
  const { line } = group;
  if (!line) return null;

  const party = settlementPartyLabel(line, t);
  const action = reconciliationRowAction(row, permissions);
  const actionLabel = t(
    action === "PAY" ? `${KEY}.PAY.${group.direction}` : `${KEY}.COMPLETE`,
  );
  const item = (
    label: "releaseStatement" | "releaseInvoice" | "cancelVoucherCode",
    target: GarageSettlementReleaseTarget,
  ): V2DropdownItem => ({
    key: `${label}:${target.code}`,
    label: t(`${KEY}.${label}`, { code: target.code }),
    variant: label === "cancelVoucherCode" ? "danger" : "default",
    onClick: () => onRelease(line, target),
  });
  const items: V2DropdownItem[] = [];
  if (voucher?.statement && permissions.statement)
    items.push(
      item("releaseStatement", {
        kind: "statement",
        voucher,
        code: voucher.statement.code,
      }),
    );
  if (permissions.invoice)
    for (const { allocationId, code } of invoices)
      if (allocationId)
        items.push(
          item("releaseInvoice", { kind: "invoice", allocationId, code }),
        );
  if (voucher && permissions.cancel)
    items.push(
      item("cancelVoucherCode", {
        kind: "voucher",
        voucher,
        code: voucher.code,
      }),
    );
  if (!action && !items.length) return null;

  const moreLabel = `${t(`${KEY}.more`)}: ${[party, voucher?.code].filter(Boolean).join(", ")}`;
  return (
    <div className="flex items-center justify-end gap-1">
      {action && (
        <V2Button
          type="button"
          size="xs"
          variant={action === "PAY" ? "default" : "outline"}
          className="min-h-11 flex-1 md:min-h-7 md:flex-none"
          aria-label={`${actionLabel}: ${party}`}
          onClick={() => onAction(line)}
        >
          {actionLabel}
        </V2Button>
      )}
      {items.length > 0 && (
        <V2Dropdown
          align="end"
          title={party}
          items={items}
          trigger={
            <V2Button
              type="button"
              size="icon-xs"
              variant="ghost"
              className="h-11 w-11 shrink-0 md:h-7 md:w-7"
              aria-label={moreLabel}
            >
              <MoreHorizontal className="h-4 w-4" />
            </V2Button>
          }
        />
      )}
    </div>
  );
}
