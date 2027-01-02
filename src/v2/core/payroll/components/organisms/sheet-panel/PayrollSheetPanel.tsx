import { Users } from "lucide-react";
import { formatDays, monthLabel } from "@/v2/core/attendance";
import { ProcurementReasonModal } from "@/v2/core/procurement";
import {
  V2Badge,
  V2Button,
  V2Skeleton,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { payMoney } from "../../../domain/payroll.rules";
import { PayrollImportDrawer } from "../../../drawers/PayrollImportDrawer";
import { PayslipDrawer } from "../../../drawers/PayslipDrawer";
import { usePayrollText } from "../../../hooks/usePayrollText";
import { PayrollLineTable } from "./PayrollLineTable";
import { PayrollSheetActions } from "./PayrollSheetActions";
import { PayrollSheetNotices } from "./PayrollSheetNotices";
import { usePayrollSheetPanel } from "./PayrollSheetPanel.hook";

export interface PayrollSheetPanelProps {
  period: string;
  branchId: string | null;
  canUpdate: boolean;
  canApprove: boolean;
  onOpenProfiles: () => void;
}

/** Bảng lương một chi nhánh: xem nháp, sửa khoản phát sinh, xuất Excel, chốt và bỏ chốt. */
export function PayrollSheetPanel({
  period,
  branchId,
  canUpdate,
  canApprove,
  onOpenProfiles,
}: PayrollSheetPanelProps) {
  const p = usePayrollText();
  const { t } = useV2Translation();
  const s = usePayrollSheetPanel(period, branchId);
  const { sheet } = s;
  if (!sheet)
    return s.loading ? (
      <V2Skeleton className="h-72 w-full" />
    ) : (
      <V2EmptyState title={p("sheet.pickBranch")} />
    );
  if (!sheet.lines.length)
    return (
      <V2EmptyState
        icon={<Users className="h-6 w-6" />}
        title={p("sheet.empty")}
        description={p("sheet.emptyHint")}
        action={
          <V2Button size="sm" onClick={onOpenProfiles}>
            {p("sheet.openProfiles")}
          </V2Button>
        }
      />
    );

  const locked = sheet.status === "LOCKED";
  const month = monthLabel(period);
  const message = p("sheet.lockMessage", {
    branch: sheet.branch.name,
    count: sheet.totals.employees,
    net: payMoney(sheet.totals.net),
  });
  const missing = sheet.missing.length;

  return (
    <div className="space-y-3" data-testid="payroll-sheet">
      <div className="flex flex-wrap items-center gap-2">
        <V2Badge variant={locked ? "success" : "warning"}>
          {p(`status.${sheet.status}`)}
        </V2Badge>
        <V2Text as="span" variant="body-sm">
          {p("sheet.standardDays", { days: formatDays(sheet.standardDays) })}
        </V2Text>
        <V2Text as="span" variant="body-sm" color="muted">
          {p(locked ? "sheet.lockedHint" : "sheet.draftHint")}
        </V2Text>
        <PayrollSheetActions
          locked={locked}
          blocked={sheet.blockers.length > 0}
          canUpdate={canUpdate}
          canApprove={canApprove}
          exporting={s.exportFile.isPending}
          toSend={s.toSend}
          onExport={() => s.exportFile.mutate(undefined)}
          onOpenJournal={s.openJournal}
          onOpen={s.setDialog}
        />
      </div>
      <PayrollSheetNotices sheet={sheet} />
      <PayrollLineTable
        lines={sheet.lines}
        slips={s.slips}
        loading={s.refreshing}
        onOpen={(line) => s.setOpenId(line.employeeId)}
      />
      {s.openLine && (
        <PayslipDrawer
          key={s.openLine.employeeId}
          period={period}
          branchId={sheet.branch.id}
          line={s.openLine}
          slip={s.openSlip}
          editable={canUpdate && !locked}
          canUpdate={canUpdate}
          onClose={() => s.setOpenId(null)}
        />
      )}
      {s.dialog === "import" && (
        <PayrollImportDrawer
          kind="items"
          period={period}
          branch={sheet.branch}
          onClose={s.close}
        />
      )}
      <V2ConfirmModal
        open={s.dialog === "send"}
        variant="primary"
        title={p("sheet.sendTitle", { month })}
        message={p("sheet.sendMessage", { count: s.toSend })}
        confirmLabel={p("sheet.send", { count: s.toSend })}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={s.send.isPending}
        onConfirm={() => s.send.mutate(undefined)}
        onCancel={s.close}
      />
      <V2ConfirmModal
        open={s.dialog === "lock"}
        variant={missing ? "warning" : "primary"}
        title={p("sheet.lockTitle", { month })}
        message={
          missing
            ? p("sheet.lockMissing", { count: missing, message })
            : message
        }
        confirmLabel={p("sheet.lock")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={s.lock.isPending}
        onConfirm={() => s.lock.mutate(undefined)}
        onCancel={s.close}
      />
      <ProcurementReasonModal
        open={s.dialog === "reopen"}
        title={p("sheet.reopenTitle", { month, branch: sheet.branch.name })}
        isLoading={s.reopen.isPending}
        onCancel={s.close}
        onConfirm={(reason) => s.reopen.mutate(reason)}
      />
    </div>
  );
}
