import { X } from "lucide-react";
import {
  DrawerField,
  DrawerSection,
  V2Button,
  V2Combobox,
  V2FileUpload,
  V2Text,
} from "@/v2/shared/components";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { CashflowImportResult } from "../../components/molecules/cashflow-import-result";
import {
  CASHFLOW_IMPORT_ACCEPT,
  CASHFLOW_IMPORT_MAX_SIZE_BYTES,
  downloadCashflowImportTemplate,
} from "./CashflowImportDrawer.helper";
import {
  useCashflowImportDrawer,
  type CashflowImportDrawerProps,
} from "./CashflowImportDrawer.hook";
import { CASHFLOW_IMPORT_MAX_FILES } from "../../api/cashflowImportApi";

/** Drawer import file sao kê (CSV/XLS/XLSX) cho tab Sao kê NH hoặc Sổ quỹ. */
export function CashflowImportDrawer(props: CashflowImportDrawerProps) {
  const { sourceType } = props;
  const state = useCashflowImportDrawer(props);
  const k = (key: string) => state.t(`v2.cashflowManagement.import.${key}`);
  const options = state.accounts.map((a) => ({
    value: a.id,
    label:
      "accountNumber" in a
        ? `${a.bankCode} ${a.accountNumber} · ${a.accountName}`
        : a.name,
  }));

  return (
    <V2StandardDrawer
      id="cashflow-import"
      open={props.open}
      onClose={props.onClose}
      mode="edit"
      title={k(`title.${sourceType}`)}
      layout="1-column"
      size="sm"
      loading={state.loading}
      confirmOnClose={state.dirty && !state.result}
      actions={
        state.result
          ? []
          : [
              {
                label: state.t("v2.common.cancel", "Hủy"),
                onClick: props.onClose,
                variant: "outline",
                disabled: state.importing,
              },
              {
                label: state.importing ? k("importing") : k("submit"),
                onClick: () => void state.submit(),
                primary: true,
                loading: state.importing,
                disabled: !state.canSubmit || state.importing,
              },
            ]
      }
    >
      {state.result ? (
        <CashflowImportResult
          result={state.result}
          rolling={state.rolling}
          onRollback={() => void state.rollback()}
          onClose={props.onClose}
        />
      ) : (
        <DrawerSection title={k(`title.${sourceType}`)}>
          <DrawerField label={k(`account.${sourceType}`)} required>
            <V2Combobox
              options={options}
              value={state.accountId}
              onValueChange={state.setAccountId}
            />
          </DrawerField>
          <DrawerField label={k("files")} required>
            <V2FileUpload
              accept={CASHFLOW_IMPORT_ACCEPT}
              maxSizeBytes={CASHFLOW_IMPORT_MAX_SIZE_BYTES}
              maxFiles={CASHFLOW_IMPORT_MAX_FILES}
              title={k("uploadTitle")}
              hint={k("hint")}
              onFilesSelected={(accepted) => state.addFiles(accepted)}
            />
            <ul className="mt-2 flex flex-col gap-1">
              {state.files.map((file, index) => (
                <li
                  key={`${file.name}-${file.size}`}
                  className="flex items-center justify-between rounded border border-border px-2 py-1 text-sm"
                >
                  <V2Text truncate>{file.name}</V2Text>
                  <V2Button
                    variant="ghost"
                    size="sm"
                    aria-label={`${k("remove")} ${file.name}`}
                    onClick={() => state.removeFile(index)}
                  >
                    <X aria-hidden className="h-4 w-4" />
                  </V2Button>
                </li>
              ))}
            </ul>
            {state.showTemplate && (
              <div className="mt-2 text-right">
                <V2Button
                  variant="link"
                  onClick={() =>
                    void downloadCashflowImportTemplate(sourceType)
                  }
                >
                  {k("template")}
                </V2Button>
              </div>
            )}
          </DrawerField>
        </DrawerSection>
      )}
    </V2StandardDrawer>
  );
}
