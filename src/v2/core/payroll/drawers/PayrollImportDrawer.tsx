import * as React from "react";
import { Download } from "lucide-react";
import { ImportIssueTable, monthLabel } from "@/v2/core/attendance";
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
import { payrollApi, type PayrollImportKind } from "../api/payrollApi";
import { usePayrollAction } from "../api/payrollQueries";
import type {
  PayrollBranch,
  PayrollImportResult,
} from "../domain/payroll.types";
import { usePayrollText } from "../hooks/usePayrollText";

const ACCEPT = [".xlsx"];
const MAX_BYTES = 10 * 1024 * 1024;

export interface PayrollImportDrawerProps {
  kind: PayrollImportKind;
  period: string;
  branch: PayrollBranch;
  onClose: () => void;
}

/** Nạp hồ sơ lương hoặc khoản phát sinh: tải mẫu điền sẵn, kiểm tra file, hết lỗi mới cho ghi. */
export function PayrollImportDrawer({
  kind,
  period,
  branch,
  onClose,
}: PayrollImportDrawerProps) {
  const p = usePayrollText();
  const sheet = { period, branchId: branch.id };
  const { t } = useV2Translation();
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<PayrollImportResult | null>(
    null,
  );
  const [rejected, setRejected] = React.useState(false);
  const check = usePayrollAction(
    (picked: File) => payrollApi.importFile(kind, sheet, picked, true),
    null,
    setPreview,
  );
  const commit = usePayrollAction(
    (picked: File) => payrollApi.importFile(kind, sheet, picked, false),
    "imported",
    onClose,
  );
  const template = usePayrollAction(
    () => payrollApi.template(kind, sheet),
    null,
    (blob) =>
      saveBlob(
        blob,
        `${kind === "items" ? "khoan-phat-sinh" : "ho-so-luong"}-${branch.code}-${period}.xlsx`,
      ),
  );

  const pick = (accepted: File[], bad: V2RejectedFile[]) => {
    const picked = accepted[0] ?? null;
    setRejected(bad.length > 0);
    setPreview(null);
    setFile(picked);
    if (picked) check.mutate(picked);
  };
  const ready = Boolean(
    file && preview && preview.errorCount === 0 && preview.employees > 0,
  );

  return (
    <V2StandardDrawer
      id={`payroll-import-${kind}`}
      open
      mode="edit"
      onClose={onClose}
      title={p(`import.${kind}Title`)}
      subtitle={p("import.subtitle", {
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
          label: p("import.submit", { count: preview?.employees ?? 0 }),
          primary: true,
          disabled: !ready || commit.isPending,
          loading: commit.isPending,
          onClick: () => file && commit.mutate(file),
        },
      ]}
    >
      <DrawerSection
        title={p("import.file")}
        titleExtra={
          <V2Button
            size="sm"
            variant="outline"
            leftIcon={<Download className="h-4 w-4" />}
            isLoading={template.isPending}
            onClick={() => template.mutate(undefined)}
          >
            {p("import.template")}
          </V2Button>
        }
      >
        <V2FileUpload
          accept={ACCEPT}
          maxFiles={1}
          maxSizeBytes={MAX_BYTES}
          disabled={check.isPending || commit.isPending}
          hint={p(`import.${kind}Hint`)}
          onFilesSelected={pick}
        />
        {rejected && (
          <V2Text as="p" variant="helper" color="destructive" className="mt-2">
            {p("import.rejected")}
          </V2Text>
        )}
        {file && (
          <V2Text as="p" variant="body-sm" className="mt-2">
            {file.name}
            {check.isPending && `: ${p("import.checking")}`}
          </V2Text>
        )}
      </DrawerSection>
      {preview && (
        <DrawerSection
          title={p("import.result")}
          count={preview.errors.length || undefined}
        >
          <V2Text as="p" variant="body-sm">
            {p("import.summary", {
              employees: preview.employees,
              rows: preview.totalRows,
              errors: preview.errorCount,
            })}
          </V2Text>
          {preview.errors.length > 0 && (
            <div className="mt-3 space-y-3">
              <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
                {p("import.fixFirst")}
              </V2AlertBanner>
              <ImportIssueTable
                label={p("import.result")}
                issues={preview.errors}
              />
            </div>
          )}
          {preview.warnings.length > 0 && (
            <div className="mt-3 space-y-2">
              <V2Text as="h4" variant="body-sm" className="font-medium">
                {p("import.warnings")}
              </V2Text>
              <ImportIssueTable
                label={p("import.warnings")}
                issues={preview.warnings}
              />
            </div>
          )}
        </DrawerSection>
      )}
    </V2StandardDrawer>
  );
}
