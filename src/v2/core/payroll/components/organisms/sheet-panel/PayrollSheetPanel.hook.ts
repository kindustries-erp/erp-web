import * as React from "react";
import { saveBlob } from "@/v2/core/export-jobs";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { navigateV2Url } from "@/v2/shared/utils/v2Url";
import { payrollApi } from "../../../api/payrollApi";
import {
  usePayrollAction,
  usePayrollSheetQuery,
} from "../../../api/payrollQueries";
import { settlementApi } from "../../../api/settlementApi";
import { usePayrollSlipsQuery } from "../../../api/settlementQueries";
import { slipsToSend } from "../../../domain/settlement.rules";
import type { SheetDialog } from "./PayrollSheetActions";

/** Dữ liệu và thao tác của bảng lương một chi nhánh. */
export function usePayrollSheetPanel(period: string, branchId: string | null) {
  const query = usePayrollSheetQuery(period, branchId);
  const [dialog, setDialog] = React.useState<SheetDialog | null>(null);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const close = React.useCallback(() => setDialog(null), []);
  const key = { period, branchId: branchId ?? "" };
  const sheet = query.data;
  const canOpenJournal = useV2HasPermission({
    collection: V2ErpResource.JOURNAL_ENTRIES,
    action: V2ErpAction.READ,
  });
  const journalId = canOpenJournal ? sheet?.journal?.id : undefined;
  const slips = usePayrollSlipsQuery(period, branchId).data;

  return {
    sheet,
    loading: query.isLoading,
    refreshing: query.isFetching,
    dialog,
    setDialog,
    close,
    openLine: sheet?.lines.find((l) => l.employeeId === openId) ?? null,
    openSlip: slips?.find((s) => s.employeeId === openId) ?? null,
    setOpenId,
    slips,
    // Chưa tải xong tình trạng phiếu thì chưa biết phải gửi bao nhiêu
    toSend: sheet && slips ? slipsToSend(sheet.lines, slips) : 0,
    send: usePayrollAction(
      () => settlementApi.sendSlips(key),
      "slipSent",
      close,
    ),
    openJournal: journalId
      ? () => navigateV2Url(`/journal-entries-finance?open=${journalId}`)
      : undefined,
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
