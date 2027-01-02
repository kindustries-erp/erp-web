import * as React from "react";
import { Unlink, Wallet } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2DrawerInfoGrid } from "@/v2/shared/components/molecules/v2-drawer-info-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { usePayrollAction } from "../api/payrollQueries";
import { settlementApi } from "../api/settlementApi";
import { payMoney } from "../domain/payroll.rules";
import { viDate } from "../domain/settlement.rules";
import type { PaymentLine, PayMatch } from "../domain/settlement.types";
import { usePayrollText } from "../hooks/usePayrollText";

export interface PaymentLineDrawerProps {
  line: PaymentLine;
  canUpdate: boolean;
  onClose: () => void;
}

/** Các phiếu chi đã khớp cho một người, bỏ khớp từng khoản. */
export function PaymentLineDrawer({
  line,
  canUpdate,
  onClose,
}: PaymentLineDrawerProps) {
  const p = usePayrollText();
  const { t } = useV2Translation();
  const [removing, setRemoving] = React.useState<PayMatch | null>(null);
  const unmatch = usePayrollAction(settlementApi.unmatch, "unmatched", () =>
    setRemoving(null),
  );
  const codeOf = (match: PayMatch) => match.voucherCode ?? p("pay.lostVoucher");
  return (
    <V2StandardDrawer
      id="payroll-payment-line"
      open
      mode="view"
      onClose={onClose}
      icon={<Wallet className="h-4 w-4" />}
      title={line.fullName}
      subtitle={line.employeeCode}
      layout="1-column"
      size="md"
      actions={[
        {
          label: t("v2.common.close", "Đóng"),
          variant: "outline",
          onClick: onClose,
        },
      ]}
    >
      <DrawerSection title={p("pay.lineTitle")}>
        <V2DrawerInfoGrid
          rows={[
            { key: "net", label: p("fields.net"), value: payMoney(line.net) },
            { key: "paid", label: p("pay.paid"), value: payMoney(line.paid) },
            {
              key: "remaining",
              label: p("pay.remaining"),
              value: payMoney(line.remaining),
            },
          ]}
        />
      </DrawerSection>
      <DrawerSection title={p("pay.vouchers")}>
        <V2DrawerLinesTable<PayMatch>
          ariaLabel={p("pay.vouchers")}
          columns={[
            {
              id: "code",
              header: p("pay.voucher"),
              grow: true,
              minWidth: 130,
              wrap: true,
            },
            { id: "date", header: p("pay.date"), width: 100 },
            {
              id: "amount",
              header: p("fields.amount"),
              width: 120,
              align: "right",
            },
            ...(canUpdate ? [{ id: "action", header: "", width: 52 }] : []),
          ]}
          rows={line.matches}
          getRowKey={(row) => row.id}
          emptyLabel={p("pay.noMatch")}
          renderCell={(column, row) => {
            if (column.id === "code") return codeOf(row);
            if (column.id === "date") return row.date ? viDate(row.date) : "—";
            if (column.id === "amount") return payMoney(row.amount);
            return (
              <V2Button
                size="sm"
                variant="ghost"
                aria-label={p("pay.unmatchOf", { code: codeOf(row) })}
                onClick={() => setRemoving(row)}
              >
                <Unlink className="h-4 w-4" />
              </V2Button>
            );
          }}
        />
      </DrawerSection>
      <V2ConfirmModal
        open={Boolean(removing)}
        variant="warning"
        title={p("pay.unmatchTitle")}
        message={p("pay.unmatchMessage", {
          amount: payMoney(removing?.amount),
          code: removing ? codeOf(removing) : "",
          name: line.fullName,
        })}
        confirmLabel={p("pay.unmatch")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={unmatch.isPending}
        onConfirm={() => {
          if (removing) unmatch.mutate(removing.id);
        }}
        onCancel={() => setRemoving(null)}
      />
    </V2StandardDrawer>
  );
}
