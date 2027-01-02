import { useQueryClient } from "@tanstack/react-query";
import { monthLabel, type SheetKey } from "@/v2/core/attendance";
import { ExcelImportDrawer } from "@/v2/core/payroll";
import { insuranceApi } from "../api/insuranceApi";
import { insuranceKeys } from "../api/insuranceQueries";
import { useInsuranceText } from "../hooks/useInsuranceText";

export interface C12ImportDrawerProps {
  sheet: SheetKey;
  branchName: string;
  templateName: string;
  onClose: () => void;
}

/** Nạp C12 của một chi nhánh một tháng; file mẫu đã điền sẵn số của ERP. */
export function C12ImportDrawer({
  sheet,
  branchName,
  templateName,
  onClose,
}: C12ImportDrawerProps) {
  const s = useInsuranceText();
  const client = useQueryClient();
  return (
    <ExcelImportDrawer
      id="insurance-import-c12"
      title={s("import.title")}
      subtitle={s("import.subtitle", {
        branch: branchName,
        month: monthLabel(sheet.period),
      })}
      hint={s("import.hint")}
      templateName={templateName}
      loadTemplate={() => insuranceApi.template(sheet)}
      importFile={(file, dryRun) => insuranceApi.importC12(sheet, file, dryRun)}
      onDone={() => {
        void client.invalidateQueries({ queryKey: insuranceKeys.all });
        onClose();
      }}
      onClose={onClose}
    />
  );
}
