import * as React from "react";
import { saveBlob } from "@/v2/core/export-jobs";
import { payrollApi } from "../../../api/payrollApi";
import {
  usePayrollAction,
  usePayrollSheetQuery,
} from "../../../api/payrollQueries";

/** Dữ liệu và thao tác của bảng lương một chi nhánh. */
export function usePayrollSheetPanel(period: string, branchId: string | null) {
  const query = usePayrollSheetQuery(period, branchId);
  const [dialog, setDialog] = React.useState<
    "import" | "lock" | "reopen" | null
  >(null);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const close = React.useCallback(() => setDialog(null), []);
  const key = { period, branchId: branchId ?? "" };
  const sheet = query.data;

  return {
    sheet,
    loading: query.isLoading,
    refreshing: query.isFetching,
    dialog,
    setDialog,
    close,
    openLine: sheet?.lines.find((l) => l.employeeId === openId) ?? null,
    setOpenId,
    exportFile: usePayrollAction(
      () => payrollApi.exportSheet(key),
      null,
      (blob) =>
        saveBlob(blob, `bang-luong-${sheet?.branch.code}-${period}.xlsx`),
    ),
    lock: usePayrollAction(() => payrollApi.lock(key), "locked", close),
    reopen: usePayrollAction(
      (reason: string) => payrollApi.reopen(sheet!.runId!, reason),
      "reopened",
      close,
    ),
  };
}
