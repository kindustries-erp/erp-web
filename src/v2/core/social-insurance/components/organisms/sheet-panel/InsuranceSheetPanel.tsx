import * as React from "react";
import { Download, FileSpreadsheet, ShieldCheck, Trash2 } from "lucide-react";
import { monthLabel } from "@/v2/core/attendance";
import { saveBlob } from "@/v2/core/export-jobs";
import { viDate } from "@/v2/core/payroll";
import { V2Button, V2Skeleton, V2Text } from "@/v2/shared/components/atoms";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { insuranceApi } from "../../../api/insuranceApi";
import {
  useInsuranceAction,
  useInsuranceSheetQuery,
} from "../../../api/insuranceQueries";
import { C12ImportDrawer } from "../../../drawers/C12ImportDrawer";
import { InsurancePersonDrawer } from "../../../drawers/InsurancePersonDrawer";
import { useInsuranceText } from "../../../hooks/useInsuranceText";
import { InsuranceCompareTable } from "./InsuranceCompareTable";

export interface InsuranceSheetPanelProps {
  period: string;
  branchId: string | null;
  canUpdate: boolean;
}

/** Bảng đóng BHXH một chi nhánh: xuất Excel, nạp C12 và xem từng người lệch. */
export function InsuranceSheetPanel({
  period,
  branchId,
  canUpdate,
}: InsuranceSheetPanelProps) {
  const s = useInsuranceText();
  const { t } = useV2Translation();
  const query = useInsuranceSheetQuery(period, branchId);
  const [importing, setImporting] = React.useState(false);
  const [removing, setRemoving] = React.useState(false);
  const [openKey, setOpenKey] = React.useState<string | null>(null);
  const sheet = query.data;
  const key = { period, branchId: branchId ?? "" };
  const fileOf = (name: string) => `${name}-${sheet?.branch.code}-${period}`;
  const exportFile = useInsuranceAction(
    () => insuranceApi.exportSheet(key),
    null,
    (blob) => saveBlob(blob, `${fileOf("bhxh")}.xlsx`),
  );
  const removeC12 = useInsuranceAction(
    () => insuranceApi.removeC12(key),
    "removed",
    () => setRemoving(false),
  );
  if (!sheet)
    return query.isLoading ? (
      <V2Skeleton className="h-72 w-full" />
    ) : (
      <V2EmptyState title={s("sheet.pickBranch")} />
    );
  const { statement, totals } = sheet;
  const openRow = sheet.rows.find((row) => row.key === openKey);
  const warnings = [
    !sheet.payrollLocked && totals.people > 0 && s("sheet.draft"),
    totals.missingCodes > 0 &&
      s("sheet.missingCodes", { count: totals.missingCodes }),
  ].filter((text): text is string => Boolean(text));

  return (
    <div className="space-y-3" data-testid="insurance-sheet">
      <div className="flex flex-wrap items-center gap-2">
        <V2Text as="span" variant="body-sm">
          {statement
            ? s("sheet.c12", {
                name: statement.fileName,
                date: viDate(statement.uploadedAt),
              })
            : s("sheet.noC12")}
        </V2Text>
        <div className="ml-auto flex flex-wrap gap-2">
          <V2Button
            size="sm"
            variant="outline"
            leftIcon={<Download className="h-4 w-4" />}
            isLoading={exportFile.isPending}
            onClick={() => exportFile.mutate(undefined)}
          >
            {s("sheet.export")}
          </V2Button>
          {canUpdate && statement && (
            <V2Button
              size="sm"
              variant="outline"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setRemoving(true)}
            >
              {s("sheet.remove")}
            </V2Button>
          )}
          {canUpdate && (
            <V2Button
              size="sm"
              leftIcon={<FileSpreadsheet className="h-4 w-4" />}
              onClick={() => setImporting(true)}
            >
              {s("sheet.import")}
            </V2Button>
          )}
        </div>
      </div>
      {warnings.map((text) => (
        <V2AlertBanner key={text} tone={V2AlertBannerTone.WARNING}>
          {text}
        </V2AlertBanner>
      ))}
      {sheet.rows.length ? (
        <>
          <InsuranceCompareTable
            rows={sheet.rows}
            compared={Boolean(statement)}
            loading={query.isFetching}
            onOpen={(row) => setOpenKey(row.key)}
          />
          <V2Text as="p" variant="helper" color="muted">
            {s("sheet.unionHint")}
          </V2Text>
        </>
      ) : (
        <V2EmptyState
          icon={<ShieldCheck className="h-6 w-6" />}
          title={s("sheet.empty")}
          description={s("sheet.emptyHint")}
        />
      )}
      {openRow && (
        <InsurancePersonDrawer
          key={openRow.key}
          sheet={key}
          row={openRow}
          hasC12={Boolean(statement)}
          canUpdate={canUpdate}
          onClose={() => setOpenKey(null)}
        />
      )}
      <V2ConfirmModal
        open={removing}
        variant="warning"
        title={s("sheet.removeTitle", {
          month: monthLabel(period),
          branch: sheet.branch.name,
        })}
        message={s("sheet.removeHint")}
        confirmLabel={s("sheet.remove")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={removeC12.isPending}
        onConfirm={() => removeC12.mutate(undefined)}
        onCancel={() => setRemoving(false)}
      />
      {importing && (
        <C12ImportDrawer
          sheet={key}
          branchName={sheet.branch.name}
          templateName={fileOf("c12")}
          onClose={() => setImporting(false)}
        />
      )}
    </div>
  );
}
