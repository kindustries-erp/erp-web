import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  formatDebtInvoiceDate,
  formatDebtInvoiceMoney as money,
} from "../../garage-case-debt-invoices";
import { garageVoucherContentLabel } from "../../garage-case-vouchers";
import type { GarageReconciliation } from "../garageReconciliation.type";
import type { GarageReconciliationActions } from "./GarageReconciliationTable.type";
import { GarageReconciliationDoc } from "./GarageReconciliationDoc";

const KEY = "v2.garageCaseSettlement";

export interface GarageReconciliationIdleProps
  extends
    Pick<GarageReconciliation, "expected" | "cancelled">,
    Pick<GarageReconciliationActions, "openDocument"> {}

/** Phiếu dự thu và phiếu đã hủy: thu vào một dòng, bấm mới liệt kê. */
export function GarageReconciliationIdle({
  expected,
  cancelled,
  openDocument,
}: GarageReconciliationIdleProps) {
  const { t } = useV2Translation();
  const [open, setOpen] = useState(false);
  const vouchers = [...expected, ...cancelled];
  if (!vouchers.length) return null;

  const counts = [
    expected.length &&
      t(`${KEY}.reconcile.expected`, { count: expected.length }),
    cancelled.length &&
      t(`${KEY}.reconcile.cancelled`, { count: cancelled.length }),
    t(`${KEY}.reconcile.idleNote`),
  ];
  const Chevron = open ? ChevronDown : ChevronRight;
  return (
    <div data-testid="settlement-idle">
      <V2Button
        type="button"
        size="sm"
        variant="ghost"
        className="h-auto min-h-11 w-full justify-start whitespace-normal text-left font-normal text-muted-fg md:min-h-8"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Chevron className="h-3.5 w-3.5 shrink-0" />
        {counts.filter(Boolean).join(", ")}
      </V2Button>
      {open && (
        <ul className="divide-y divide-border border-t border-border">
          {vouchers.map((voucher) => (
            <li
              key={voucher.id}
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-1.5"
            >
              <GarageReconciliationDoc
                code={voucher.code}
                detail={[
                  voucher.date && formatDebtInvoiceDate(voucher.date),
                  garageVoucherContentLabel(t, voucher.content),
                ]
                  .filter(Boolean)
                  .join(" · ")}
                onOpen={openDocument({
                  kind: "voucher",
                  id: voucher.id,
                  code: voucher.code,
                })}
                openLabel={t(`${KEY}.action.open`, { code: voucher.code })}
              />
              <V2Text variant="caption" color="muted" className="tabular-nums">
                {`${t(`v2.garageCaseVouchers.status.${voucher.status}`)} · ${money(voucher.voucherAmount)}`}
              </V2Text>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
