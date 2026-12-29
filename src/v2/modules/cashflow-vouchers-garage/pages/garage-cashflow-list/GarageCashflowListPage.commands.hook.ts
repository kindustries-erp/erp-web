import * as React from "react";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { FlowResult } from "@/v2/shared/api/flowResult";
import { useGarageCashflowMutations, type GarageCashflowRow } from "../../api";
import {
  changedVoucherBalances,
  type GarageVoucherBalancesResult,
} from "../../components/garage-voucher-balances";
import { voucherSavedToast } from "../../components/garage-voucher-impact";

/** Duyệt, xác nhận đã thu chi, hủy (qua hộp xác nhận); báo kết quả bằng toast, công nợ đổi thì hiện số dư. */
export function useGarageCashflowCommands() {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { changeStatus, cancel } = useGarageCashflowMutations();
  const [cancelTarget, setCancelTarget] =
    React.useState<CashflowVoucherRecord | null>(null);
  const [balances, setBalances] =
    React.useState<GarageVoucherBalancesResult | null>(null);

  const run = async (
    action: () => Promise<FlowResult<GarageCashflowRow>>,
    toastKey: string,
    code: string,
  ) => {
    try {
      const result = await action();
      showToast(
        voucherSavedToast(
          t(`v2.garageCashflow.toast.${toastKey}`, { code }),
          result.issues,
        ),
      );
      const changed = changedVoucherBalances(result.balances);
      if (changed.length) setBalances({ voucherCode: code, balances: changed });
      return true;
    } catch (error) {
      showToast({
        title: extractV2ApiError(error, t("v2.garageCashflow.toast.saveError")),
        variant: "destructive",
      });
      return false;
    }
  };

  const setStatus =
    (status: "APPROVED" | "PAID", toastKey: string) =>
    (row: CashflowVoucherRecord) =>
      void run(
        () => changeStatus.mutateAsync({ id: row.id, status }),
        toastKey,
        row.voucherCode,
      );

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    const ok = await run(
      () => cancel.mutateAsync(cancelTarget.id),
      "cancelled",
      cancelTarget.voucherCode,
    );
    if (ok) setCancelTarget(null);
  };

  return {
    approve: setStatus("APPROVED", "approved"),
    markPaid: setStatus("PAID", "paid"),
    cancelTarget,
    askCancel: setCancelTarget,
    closeCancel: () => setCancelTarget(null),
    confirmCancel,
    cancelling: cancel.isPending,
    balances,
    closeBalances: () => setBalances(null),
  };
}
