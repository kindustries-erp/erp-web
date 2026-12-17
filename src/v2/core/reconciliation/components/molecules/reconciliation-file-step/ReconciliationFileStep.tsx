import * as React from "react";
import { Download } from "lucide-react";
import {
  V2Button,
  V2Combobox,
  V2DateRangePicker,
  V2FileUpload,
  V2Text,
} from "@/v2/shared/components";
import "../../../reconciliation.locale";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { ReconciliationFileStepProps } from "./ReconciliationFileStep.type";

const MAX_SIZE_BYTES = 10 * 1024 * 1024;

/** Lưới theo số ô chọn (tài khoản, khoảng ngày) đứng trước nút tải. */
const GRID_BY_FIELDS = [
  "grid grid-cols-1 gap-2 md:grid-cols-[auto]",
  "grid grid-cols-1 gap-2 md:grid-cols-[1fr_auto]",
  "grid grid-cols-1 gap-2 md:grid-cols-[1fr_1fr_auto]",
];

/** Bước tải file (tài khoản + khoảng ngày) và upload file đã sửa. */
export const ReconciliationFileStep: React.FC<ReconciliationFileStepProps> = (
  props,
) => {
  const k = useReconciliationText();
  const hasAccounts = !!props.accounts?.length;
  const fields = Number(hasAccounts) + Number(!props.hideRange);
  const grid = GRID_BY_FIELDS[fields];
  const [accountId, setAccountId] = React.useState(
    props.defaultAccountId ?? null,
  );
  const [range, setRange] = React.useState<{ from?: string; to?: string }>({
    from: props.defaultFrom,
    to: props.defaultTo,
  });

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-2">
        <V2Text weight="medium">{k("export.title")}</V2Text>
        <V2Text color="muted">{k("export.hint")}</V2Text>
        <div className={grid}>
          {hasAccounts && (
            <V2Combobox
              aria-label={k("export.account")}
              placeholder={`${k("export.account")}: ${k("export.allAccounts")}`}
              options={props.accounts!}
              value={accountId}
              onValueChange={setAccountId}
              clearable
            />
          )}
          {!props.hideRange && (
            <V2DateRangePicker
              aria-label={k("export.range")}
              value={range}
              onValueChange={setRange}
            />
          )}
          <V2Button
            variant="outline"
            className="min-h-11 md:min-h-9"
            isLoading={props.exporting}
            disabled={
              (!props.hideRange && (!range.from || !range.to)) ||
              props.exporting
            }
            onClick={() =>
              props.onExport({
                accountId,
                dateFrom: range.from ?? "",
                dateTo: range.to ?? "",
              })
            }
          >
            <Download aria-hidden className="h-4 w-4" />
            {k("export.action")}
          </V2Button>
        </div>
      </section>
      {props.canUpload && (
        <section className="flex flex-col gap-2">
          <V2Text weight="medium">{k("upload.title")}</V2Text>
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
        </section>
      )}
    </div>
  );
};
ReconciliationFileStep.displayName = "ReconciliationFileStep";
