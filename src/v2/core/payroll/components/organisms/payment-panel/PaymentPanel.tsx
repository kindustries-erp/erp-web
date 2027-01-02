import * as React from "react";
import { Lock } from "lucide-react";
import { V2Skeleton, V2Switch, V2Text } from "@/v2/shared/components/atoms";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import { usePayrollPaymentsQuery } from "../../../api/settlementQueries";
import { payMoney } from "../../../domain/payroll.rules";
import { PaymentLineDrawer } from "../../../drawers/PaymentLineDrawer";
import { PaymentMatchDrawer } from "../../../drawers/PaymentMatchDrawer";
import { usePayrollText } from "../../../hooks/usePayrollText";
import { PaymentLineTable } from "./PaymentLineTable";
import { PaymentVoucherTable } from "./PaymentVoucherTable";

export interface PaymentPanelProps {
  period: string;
  branchId: string | null;
  canUpdate: boolean;
}

/** Đối soát lương đã chốt với tiền đã chi của một chi nhánh. */
export function PaymentPanel({
  period,
  branchId,
  canUpdate,
}: PaymentPanelProps) {
  const p = usePayrollText();
  const [all, setAll] = React.useState(false);
  const [voucherId, setVoucherId] = React.useState<string | null>(null);
  const [lineId, setLineId] = React.useState<string | null>(null);
  const query = usePayrollPaymentsQuery(period, branchId, all);
  const { data } = query;
  const openVoucher = React.useCallback(
    (row: { id: string }) => setVoucherId(row.id),
    [],
  );
  if (!data)
    return query.isLoading ? (
      <V2Skeleton className="h-72 w-full" />
    ) : (
      <V2EmptyState title={p("sheet.pickBranch")} />
    );
  if (!data.locked)
    return (
      <V2EmptyState
        icon={<Lock className="h-6 w-6" />}
        title={p("pay.notLocked")}
        description={p("pay.notLockedHint")}
      />
    );
  const voucher = data.vouchers.find((v) => v.id === voucherId);
  const line = data.lines.find((l) => l.lineId === lineId);
  const sheet = { period, branchId: branchId! };

  return (
    <div className="space-y-4" data-testid="payroll-payments">
      <V2Text as="p" variant="body-sm">
        {p("pay.summary", {
          net: payMoney(data.totals.net),
          paid: payMoney(data.totals.paid),
          remaining: payMoney(data.totals.remaining),
        })}
      </V2Text>
      <section className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <V2Text as="h3" variant="body-sm" className="font-medium">
            {p("pay.voucherTitle")}
          </V2Text>
          <V2Switch
            checked={all}
            onCheckedChange={setAll}
            label={p("pay.showAll")}
          />
        </div>
        <PaymentVoucherTable
          vouchers={data.vouchers}
          loading={query.isFetching}
          canUpdate={canUpdate}
          onMatch={openVoucher}
        />
      </section>
      <section className="space-y-2">
        <V2Text as="h3" variant="body-sm" className="font-medium">
          {p("pay.lineTitle")}
        </V2Text>
        <PaymentLineTable
          lines={data.lines}
          loading={query.isFetching}
          onOpen={(row) => setLineId(row.lineId)}
        />
      </section>
      {voucher && (
        <PaymentMatchDrawer
          key={voucher.id}
          sheet={sheet}
          voucher={voucher}
          lines={data.lines}
          onClose={() => setVoucherId(null)}
        />
      )}
      {line && (
        <PaymentLineDrawer
          line={line}
          canUpdate={canUpdate}
          onClose={() => setLineId(null)}
        />
      )}
    </div>
  );
}
