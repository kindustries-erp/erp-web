import * as React from "react";
import { AlertCircle, CheckCircle2, ReceiptText } from "lucide-react";
import { monthLabel } from "@/v2/core/attendance";
import { ProcurementReasonModal } from "@/v2/core/procurement";
import {
  V2Badge,
  V2Button,
  V2Skeleton,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import { usePayrollAction } from "../../../api/payrollQueries";
import { settlementApi } from "../../../api/settlementApi";
import { useMyPayslipsQuery } from "../../../api/settlementQueries";
import { payMoney } from "../../../domain/payroll.rules";
import { SLIP_VARIANT, viDate } from "../../../domain/settlement.rules";
import { usePayrollText } from "../../../hooks/usePayrollText";
import { PayslipView } from "../payslip-view";

/** Nhân viên xem phiếu lương của mình, xác nhận đúng hoặc báo chỗ sai. */
export function MyPayslipsPanel() {
  const p = usePayrollText();
  const { data, isLoading } = useMyPayslipsQuery();
  const [pickedId, setPickedId] = React.useState<string | null>(null);
  const [disputing, setDisputing] = React.useState(false);
  const answer = usePayrollAction(settlementApi.answer, "slipAnswered", () =>
    setDisputing(false),
  );
  if (isLoading) return <V2Skeleton className="h-72 w-full" />;
  const slips = data?.slips ?? [];
  const slip = slips.find((s) => s.id === pickedId) ?? slips[0];
  if (!slip) {
    const key = data && !data.linked ? "notLinked" : "empty";
    return (
      <V2EmptyState
        icon={<ReceiptText className="h-6 w-6" />}
        title={p(`mine.${key}`)}
        description={p(`mine.${key}Hint`)}
      />
    );
  }
  const reply = (agree: boolean, reason?: string) =>
    answer.mutate({ id: slip.id, agree, reason, sentAt: slip.sentAt });

  return (
    <div className="mx-auto w-full max-w-2xl" data-testid="my-payslips">
      <div className="mb-3 space-y-2 rounded-lg border border-border bg-surface p-4">
        <div className="flex items-center justify-between gap-2">
          <V2Combobox
            className="w-40"
            aria-label={p("month")}
            searchable={false}
            options={slips.map((s) => ({
              value: s.id,
              label: monthLabel(s.period),
            }))}
            value={slip.id}
            onValueChange={setPickedId}
          />
          <V2Badge variant={SLIP_VARIANT[slip.status]}>
            {p(`mine.status.${slip.status}`)}
          </V2Badge>
        </div>
        <V2Text as="p" variant="body-sm" color="muted">
          {p("fields.net")} · {slip.branchName}
        </V2Text>
        <V2Text as="p" variant="h2" className="tabular-nums">
          {p("dong", { value: payMoney(slip.line.result.net) })}
        </V2Text>
        <V2Text as="p" variant="helper" color="muted">
          {p("slip.sentAt", { date: viDate(slip.sentAt) })}
        </V2Text>
        {slip.reason && (
          <V2Text as="p" variant="body-sm">
            {p("mine.reason", { text: slip.reason })}
          </V2Text>
        )}
        {slip.reply && (
          <V2Text as="p" variant="body-sm">
            {p("mine.reply", { text: slip.reply })}
          </V2Text>
        )}
      </div>
      <PayslipView line={slip.line} />
      {slip.status === "SENT" && (
        <div className="sticky bottom-0 mt-3 grid grid-cols-2 gap-2 border-t border-border bg-background py-3">
          <V2Button
            variant="outline"
            leftIcon={<AlertCircle className="h-4 w-4" />}
            disabled={answer.isPending}
            onClick={() => setDisputing(true)}
          >
            {p("mine.dispute")}
          </V2Button>
          <V2Button
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
            isLoading={answer.isPending}
            onClick={() => reply(true)}
          >
            {p("mine.confirm")}
          </V2Button>
        </div>
      )}
      <ProcurementReasonModal
        open={disputing}
        title={p("mine.disputeTitle", { month: monthLabel(slip.period) })}
        isLoading={answer.isPending}
        onCancel={() => setDisputing(false)}
        onConfirm={(reason) => reply(false, reason)}
      />
    </div>
  );
}
