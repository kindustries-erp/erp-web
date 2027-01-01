import * as React from "react";
import { PenLine, Send } from "lucide-react";
import { V2Badge, V2Button, V2Text, V2Textarea } from "@/v2/shared/components";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { usePayrollAction } from "../../../api/payrollQueries";
import { settlementApi } from "../../../api/settlementApi";
import { SLIP_VARIANT, viDate } from "../../../domain/settlement.rules";
import type { PayrollSlip } from "../../../domain/settlement.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

const REPLY_MAX = 500;

export interface PayslipStatusSectionProps {
  period: string;
  branchId: string;
  employeeId: string;
  slip: PayrollSlip | null;
  canUpdate: boolean;
}

/** Tình trạng phiếu lương của một người: gửi, gửi lại kèm giải thích, ghi nhận ký giấy. */
export function PayslipStatusSection({
  period,
  branchId,
  employeeId,
  slip,
  canUpdate,
}: PayslipStatusSectionProps) {
  const p = usePayrollText();
  const sheet = { period, branchId };
  const [reply, setReply] = React.useState("");
  const send = usePayrollAction(
    () =>
      settlementApi.sendSlips(sheet, {
        employeeIds: [employeeId],
        reply: reply.trim() || null,
      }),
    "slipSent",
    () => setReply(""),
  );
  const paper = usePayrollAction(
    () => settlementApi.confirmOnPaper(sheet, employeeId),
    "slipPaper",
  );
  const disputed = slip?.status === "DISPUTED";
  const canSend = !slip || slip.stale || disputed;
  const busy = send.isPending || paper.isPending;
  const notes: [string, string | null | undefined][] = [
    ["slip.reason", slip?.reason],
    ["slip.reply", slip?.reply],
  ];
  return (
    <DrawerSection title={p("slip.status")}>
      <div className="space-y-2" data-testid="payslip-status">
        <div className="flex flex-wrap items-center gap-2">
          <V2Badge variant={slip ? SLIP_VARIANT[slip.status] : "outline"}>
            {p(slip ? `slipStatus.${slip.status}` : "slipStatus.NONE")}
          </V2Badge>
          {slip && (
            <V2Text as="span" variant="body-sm" color="muted">
              {p("slip.sentAt", { date: viDate(slip.sentAt) })}
              {slip.answeredAt &&
                `, ${p(slip.onPaper ? "slip.paperAt" : "slip.answeredAt", {
                  date: viDate(slip.answeredAt),
                })}`}
            </V2Text>
          )}
        </div>
        {slip?.stale && (
          <V2Text as="p" variant="body-sm" color="destructive">
            {p("slip.stale")}
          </V2Text>
        )}
        {notes.map(
          ([key, text]) =>
            text && (
              <V2Text as="p" variant="body-sm" key={key}>
                {p(key, { text })}
              </V2Text>
            ),
        )}
        {canUpdate && disputed && (
          <V2Textarea
            aria-label={p("slip.replyLabel")}
            placeholder={p("slip.replyLabel")}
            rows={2}
            maxLength={REPLY_MAX}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
          />
        )}
        {canUpdate && (
          <div className="flex flex-wrap gap-2">
            {canSend && (
              <V2Button
                size="sm"
                variant="outline"
                leftIcon={<Send className="h-4 w-4" />}
                isLoading={send.isPending}
                disabled={busy}
                onClick={() => send.mutate(undefined)}
              >
                {p(slip ? "slip.resend" : "slip.send")}
              </V2Button>
            )}
            {slip?.status === "SENT" && !slip.stale && (
              <V2Button
                size="sm"
                variant="outline"
                leftIcon={<PenLine className="h-4 w-4" />}
                isLoading={paper.isPending}
                disabled={busy}
                onClick={() => paper.mutate(undefined)}
              >
                {p("slip.paper")}
              </V2Button>
            )}
          </div>
        )}
      </div>
    </DrawerSection>
  );
}
