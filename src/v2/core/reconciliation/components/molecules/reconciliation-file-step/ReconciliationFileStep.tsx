import * as React from "react";
import { Download } from "lucide-react";
import {
  V2Button,
  V2Combobox,
  V2FileUpload,
  V2Text,
  formatDisplayDate,
} from "@/v2/shared/components";
import type { V2DateRange } from "@/v2/shared/types/v2-table";
import "../../../reconciliation.locale";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { useReconciliationRange } from "./ReconciliationFileStep.hook";
import { ReconciliationRangeField } from "./ReconciliationRangeField";
import { ReconciliationTwoWays } from "./ReconciliationTwoWays";
import type { ReconciliationFileStepProps } from "./ReconciliationFileStep.type";

const MAX_SIZE_BYTES = 10 * 1024 * 1024;

/** Bước tải file (tài khoản + khoảng ngày) và upload file đã sửa. */
export const ReconciliationFileStep: React.FC<ReconciliationFileStepProps> = (
  props,
) => {
  const k = useReconciliationText();
  const hasAccounts = !!props.accounts?.length;
  const [accountId, setAccountId] = React.useState(
    props.defaultAccountId ?? null,
  );
  const rangeState = useReconciliationRange({
    from: props.defaultFrom || undefined,
    to: props.defaultTo || undefined,
  });
  // Phạm vi cố định thì không gửi khoảng ngày
  const range: V2DateRange = props.hideRange ? {} : rangeState.range;
  const missingRange = !props.hideRange && (!range.from || !range.to);

  const account = hasAccounts && (
    <div className="min-w-0 md:min-w-56 md:flex-1">
      <V2Combobox
        aria-label={k("export.account")}
        placeholder={`${k("export.account")}: ${k("export.allAccounts")}`}
        options={props.accounts!}
        value={accountId}
        onValueChange={setAccountId}
        clearable
      />
    </div>
  );

  const exportButton = (
    <V2Button
      variant="outline"
      className="min-h-11 md:min-h-9 md:shrink-0"
      isLoading={props.exporting}
      disabled={missingRange || props.exporting}
      onClick={() =>
        props.onExport({
          accountId,
          dateFrom: range.from ?? "",
          dateTo: range.to ?? "",
        })
      }
      leftIcon={<Download className="h-4 w-4" />}
    >
      {k("export.action")}
    </V2Button>
  );
  const upload = props.canUpload && (
    <V2FileUpload
      accept={[".xlsx"]}
      maxSizeBytes={MAX_SIZE_BYTES}
      maxFiles={1}
      disabled={props.uploading}
      title={props.uploading ? k("upload.reading") : k("upload.drop")}
      hint={k("upload.hint")}
      onFilesSelected={(accepted, rejected) => {
        if (rejected.length) props.onReject();
        else if (accepted[0]) props.onUpload(accepted[0]);
      }}
    />
  );
  const { onOpenWeb } = props;
  if (onOpenWeb) {
    return (
      <ReconciliationTwoWays
        range={
          !props.hideRange && (
            <ReconciliationRangeField state={rangeState}>
              {account}
            </ReconciliationRangeField>
          )
        }
        missingRange={missingRange}
        onOpenWeb={() =>
          onOpenWeb({ dateFrom: range.from ?? "", dateTo: range.to ?? "" })
        }
        exportButton={exportButton}
        upload={upload}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-2">
        <V2Text weight="medium">{k("export.title")}</V2Text>
        <V2Text color="muted">{k("export.hint")}</V2Text>
        <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
          {props.hideRange ? (
            account
          ) : (
            <ReconciliationRangeField state={rangeState}>
              {account}
            </ReconciliationRangeField>
          )}
          {exportButton}
        </div>
        {!props.hideRange && (
          <V2Text variant="caption" color="muted">
            {missingRange
              ? k("export.rangeMissing")
              : k("export.rangeHint", {
                  from: formatDisplayDate(range.from),
                  to: formatDisplayDate(range.to),
                })}
          </V2Text>
        )}
      </section>
      {upload && (
        <section className="flex flex-col gap-2">
          <V2Text weight="medium">{k("upload.title")}</V2Text>
          {upload}
        </section>
      )}
    </div>
  );
};
ReconciliationFileStep.displayName = "ReconciliationFileStep";
