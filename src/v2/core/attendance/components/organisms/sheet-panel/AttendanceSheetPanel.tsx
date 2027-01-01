import { FileSpreadsheet, Lock, Unlock, Users } from "lucide-react";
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
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { formatDays, monthLabel } from "../../../domain/attendance.rules";
import { AttendanceImportDrawer } from "../../../drawers/AttendanceImportDrawer";
import { useAttendanceText } from "../../../hooks/useAttendanceText";
import { AttendanceLegend } from "../../molecules/cell-editor";
import { AttendanceGridTable, AttendanceMemberList } from "../attendance-grid";
import { useAttendanceSheetPanel } from "./AttendanceSheetPanel.hook";
import { StandardDaysField } from "./StandardDaysField";

export interface AttendanceSheetPanelProps {
  period: string;
  branchId: string | null;
  canUpdate: boolean;
  canApprove: boolean;
}

/** Bảng công của một chi nhánh trong tháng: chấm từng ô, nạp Excel, chốt và bỏ chốt. */
export function AttendanceSheetPanel({
  period,
  branchId,
  canUpdate,
  canApprove,
}: AttendanceSheetPanelProps) {
  const a = useAttendanceText();
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const s = useAttendanceSheetPanel(period, branchId);
  const { grid } = s;
  if (!grid)
    return s.loading ? (
      <V2Skeleton className="h-72 w-full" />
    ) : (
      <V2EmptyState title={a("sheet.pickBranch")} />
    );
  if (!grid.members.length)
    return (
      <V2EmptyState
        icon={<Users className="h-6 w-6" />}
        title={a("sheet.empty")}
        description={a("sheet.emptyHint")}
      />
    );

  const locked = grid.status === "LOCKED";
  const editable = canUpdate && !locked;
  const month = monthLabel(period);
  const lockMessage = a("sheet.lockMessage", {
    branch: grid.branch.name,
    count: grid.members.length,
    work: formatDays(grid.totals.work),
  });
  const View = isMobile ? AttendanceMemberList : AttendanceGridTable;

  return (
    <div className="space-y-3" data-testid="attendance-sheet">
      <div className="flex flex-wrap items-center gap-2">
        <V2Badge variant={locked ? "success" : "warning"}>
          {a(`status.${grid.status}`)}
        </V2Badge>
        <StandardDaysField
          value={grid.standardDays}
          calendarDays={grid.calendarDays}
          editable={editable}
          saving={s.standardDays.isPending}
          onSave={(value, onSaved) =>
            s.standardDays.mutate(value, { onSuccess: onSaved })
          }
        />
        {locked && (
          <V2Text as="span" variant="body-sm" color="muted">
            {a("sheet.lockedHint")}
          </V2Text>
        )}
        <div className="ml-auto flex flex-wrap gap-2">
          {editable && (
            <V2Button
              size="sm"
              variant="outline"
              leftIcon={<FileSpreadsheet className="h-4 w-4" />}
              onClick={() => s.setDialog("import")}
            >
              {a("sheet.import")}
            </V2Button>
          )}
          {canApprove && (
            <V2Button
              size="sm"
              variant={locked ? "outline" : "default"}
              leftIcon={
                locked ? (
                  <Unlock className="h-4 w-4" />
                ) : (
                  <Lock className="h-4 w-4" />
                )
              }
              onClick={() => s.setDialog(locked ? "reopen" : "lock")}
            >
              {a(locked ? "sheet.reopen" : "sheet.lock")}
            </V2Button>
          )}
        </div>
      </div>
      <View
        grid={grid}
        editable={editable}
        saving={s.saving}
        onSaveCell={s.saveCell}
      />
      {!isMobile && <AttendanceLegend />}
      {s.dialog === "import" && (
        <AttendanceImportDrawer
          period={period}
          branch={grid.branch}
          onClose={s.close}
        />
      )}
      <V2ConfirmModal
        open={s.dialog === "lock"}
        variant={grid.totals.missing ? "warning" : "primary"}
        title={a("sheet.lockTitle", { month })}
        message={
          grid.totals.missing
            ? a("sheet.lockMissing", {
                missing: formatDays(grid.totals.missing),
                message: lockMessage,
              })
            : lockMessage
        }
        confirmLabel={a("sheet.lock")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={s.lock.isPending}
        onConfirm={() => s.lock.mutate(undefined)}
        onCancel={s.close}
      />
      <ProcurementReasonModal
        open={s.dialog === "reopen"}
        title={a("sheet.reopenTitle", { month, branch: grid.branch.name })}
        isLoading={s.reopen.isPending}
        onCancel={s.close}
        onConfirm={(reason) => s.reopen.mutate(reason)}
      />
    </div>
  );
}
