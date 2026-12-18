import * as React from "react";
import { Download } from "lucide-react";
import {
  DrawerField,
  DrawerSection,
  V2Button,
  V2FileUpload,
  V2Text,
} from "@/v2/shared/components";
import { CASHFLOW_IMPORT_MAX_FILES } from "../../api/cashflowImportApi";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { CashflowImportFileList } from "../../components/molecules/cashflow-import-file-list";
import { CashflowImportPreview } from "../../components/organisms/cashflow-import-preview";
import {
  CASHFLOW_IMPORT_ACCEPT,
  CASHFLOW_IMPORT_MAX_SIZE_BYTES,
} from "./CashflowImportDrawer.helper";
import type { useCashflowImportDrawer } from "./CashflowImportDrawer.hook";
import type { CashflowImportFileTarget } from "./CashflowImportFileDrawer";
import { useCashflowImportTemplate } from "./useCashflowImportTemplate";

export interface CashflowImportFormProps {
  state: ReturnType<typeof useCashflowImportDrawer>;
  sourceType: CashflowSourceType;
  onOpenFile: (target: CashflowImportFileTarget) => void;
}

/** Tab Import: file mẫu, chọn tệp, rồi kết quả kiểm tra. */
export const CashflowImportForm: React.FC<CashflowImportFormProps> = ({
  state,
  sourceType,
  onOpenFile,
}) => {
  const k = (key: string) => state.t(`v2.cashflowManagement.import.${key}`);
  const template = useCashflowImportTemplate(sourceType, state.account);
  const busy = state.checking || state.importing;

  return (
    <>
      <DrawerSection title={k("files")}>
        <DrawerField label={k("files")} required>
          <div className="flex flex-col gap-2">
            <V2FileUpload
              accept={CASHFLOW_IMPORT_ACCEPT}
              maxSizeBytes={CASHFLOW_IMPORT_MAX_SIZE_BYTES}
              maxFiles={CASHFLOW_IMPORT_MAX_FILES}
              disabled={busy}
              title={k("uploadTitle")}
              hint={k("hint")}
              onFilesSelected={(accepted) => state.addFiles(accepted)}
            />
            <CashflowImportFileList
              files={state.files}
              disabled={busy}
              onPreview={(file) =>
                onOpenFile({ name: file.name, fetchBlob: async () => file })
              }
              onRemove={state.removeFile}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <V2Text variant="caption" className="text-muted-foreground">
                {k(`templateHint.${sourceType}`)}
              </V2Text>
              <V2Button
                variant="outline"
                size="sm"
                leftIcon={<Download className="h-3.5 w-3.5" />}
                disabled={!state.account || template.downloading}
                onClick={() => void template.download()}
              >
                {k("template")}
              </V2Button>
            </div>
          </div>
        </DrawerField>
      </DrawerSection>
      {state.preview && (
        <DrawerSection title={k("preview.title")}>
          <CashflowImportPreview
            preview={state.preview}
            included={state.included}
            onToggle={state.toggleInclude}
            disabled={state.importing}
          />
        </DrawerSection>
      )}
    </>
  );
};
CashflowImportForm.displayName = "CashflowImportForm";
