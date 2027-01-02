import { monthLabel } from "@/v2/core/attendance";
import { payrollApi, type PayrollImportKind } from "../api/payrollApi";
import type { PayrollBranch } from "../domain/payroll.types";
import { usePayrollText } from "../hooks/usePayrollText";
import { ExcelImportDrawer } from "./ExcelImportDrawer";

export interface PayrollImportDrawerProps {
  kind: PayrollImportKind;
  period: string;
  branch: PayrollBranch;
  onClose: () => void;
}

/** Nạp hồ sơ lương hoặc khoản phát sinh của một chi nhánh. */
export function PayrollImportDrawer({
  kind,
  period,
  branch,
  onClose,
}: PayrollImportDrawerProps) {
  const p = usePayrollText();
  const sheet = { period, branchId: branch.id };
  const name = kind === "items" ? "khoan-phat-sinh" : "ho-so-luong";
  return (
    <ExcelImportDrawer
      id={`payroll-import-${kind}`}
      title={p(`import.${kind}Title`)}
      subtitle={p("import.subtitle", {
        branch: branch.name,
        month: monthLabel(period),
      })}
      hint={p(`import.${kind}Hint`)}
      templateName={`${name}-${branch.code}-${period}`}
      loadTemplate={() => payrollApi.template(kind, sheet)}
      importFile={(file, dryRun) =>
        payrollApi.importFile(kind, sheet, file, dryRun)
      }
      onDone={onClose}
      onClose={onClose}
    />
  );
}
