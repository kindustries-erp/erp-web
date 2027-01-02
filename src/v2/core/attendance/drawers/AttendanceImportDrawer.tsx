import * as React from "react";
import { Download } from "lucide-react";
import { saveBlob } from "@/v2/core/export-jobs";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2FileUpload,
  type V2RejectedFile,
} from "@/v2/shared/components/molecules/v2-file-upload";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { attendanceApi } from "../api/attendanceApi";
import { useAttendanceAction } from "../api/attendanceQueries";
import { formatDays, monthLabel } from "../domain/attendance.rules";
import type {
  AttendanceBranch,
  AttendanceImportResult,
} from "../domain/attendance.types";
import { useAttendanceText } from "../hooks/useAttendanceText";
import { ImportIssueTable } from "./ImportIssueTable";

const ACCEPT = [".xlsx"];
const MAX_BYTES = 10 * 1024 * 1024;

export interface AttendanceImportDrawerProps {
  period: string;
  branch: AttendanceBranch;
  onClose: () => void;
}

/** Nạp công bằng Excel: tải mẫu đã có sẵn nhân viên, kiểm tra file, hết lỗi mới cho ghi. */
export function AttendanceImportDrawer({
  period,
  branch,
  onClose,
}: AttendanceImportDrawerProps) {
  const a = useAttendanceText();
  const sheet = { period, branchId: branch.id };
  const { t } = useV2Translation();
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<AttendanceImportResult | null>(
    null,
  );
  const [rejected, setRejected] = React.useState(false);
  const check = useAttendanceAction(
    (picked: File) => attendanceApi.importFile(sheet, picked, true),
    null,
    setPreview,
  );
  const commit = useAttendanceAction(
    (picked: File) => attendanceApi.importFile(sheet, picked, false),
    "imported",
    onClose,
  );
  const template = useAttendanceAction(
    () => attendanceApi.template(sheet),
    null,
    (blob) => saveBlob(blob, `bang-cong-${branch.code}-${period}.xlsx`),
  );

  const pick = (accepted: File[], bad: V2RejectedFile[]) => {
    const picked = accepted[0] ?? null;
    setRejected(bad.length > 0);
    setPreview(null);
    setFile(picked);
    if (picked) check.mutate(picked);
  };
  const ready = Boolean(
    file && preview && preview.errorCount === 0 && preview.cells > 0,
  );

  return (
    <V2StandardDrawer
      id="attendance-import"
      open
      mode="edit"
      onClose={onClose}
      title={a("import.title")}
      subtitle={a("import.subtitle", {
        branch: branch.name,
        month: monthLabel(period),
      })}
      layout="1-column"
      size="md"
      actions={[
        {
          label: t("v2.common.cancel", "Hủy"),
          variant: "outline",
          onClick: onClose,
        },
        {
          label: a("import.submit", { count: formatDays(preview?.cells ?? 0) }),
          primary: true,
          disabled: !ready || commit.isPending,
          loading: commit.isPending,
          onClick: () => file && commit.mutate(file),
        },
      ]}
    >
      <DrawerSection
        title={a("import.file")}
        titleExtra={
          <V2Button
            size="sm"
            variant="outline"
            leftIcon={<Download className="h-4 w-4" />}
            isLoading={template.isPending}
            onClick={() => template.mutate(undefined)}
          >
            {a("import.template")}
          </V2Button>
        }
      >
        <V2FileUpload
          accept={ACCEPT}
          maxFiles={1}
          maxSizeBytes={MAX_BYTES}
          disabled={check.isPending || commit.isPending}
          hint={a("import.hint")}
          onFilesSelected={pick}
        />
        {rejected && (
          <V2Text as="p" variant="helper" color="destructive" className="mt-2">
            {a("import.rejected")}
          </V2Text>
        )}
        {file && (
          <V2Text as="p" variant="body-sm" className="mt-2">
            {file.name}
            {check.isPending && `: ${a("import.checking")}`}
          </V2Text>
        )}
      </DrawerSection>
      {preview && (
        <DrawerSection
          title={a("import.result")}
          count={preview.errors.length || undefined}
        >
          <V2Text as="p" variant="body-sm">
            {a("import.summary", {
              employees: preview.employees,
              cells: formatDays(preview.cells),
              errors: preview.errorCount,
            })}
          </V2Text>
          {preview.errors.length > 0 && (
            <div className="mt-3 space-y-3">
              <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
                {a("import.fixFirst")}
              </V2AlertBanner>
              <ImportIssueTable
                label={a("import.result")}
                issues={preview.errors}
              />
            </div>
          )}
          {preview.warnings.length > 0 && (
            <div className="mt-3 space-y-2">
              <V2Text as="h4" variant="body-sm" className="font-medium">
                {a("import.warnings")}
              </V2Text>
              <ImportIssueTable
                label={a("import.warnings")}
                issues={preview.warnings}
              />
            </div>
          )}
        </DrawerSection>
      )}
    </V2StandardDrawer>
  );
}
