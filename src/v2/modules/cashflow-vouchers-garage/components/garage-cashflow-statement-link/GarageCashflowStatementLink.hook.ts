import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  useGarageCashflowStatementLinkQuery,
  useGarageCashflowStatementMutations,
  useGarageUnlinkImpactQuery,
  type GarageCashflowRow,
  type GarageStatementCandidate,
} from "../../api";
import { voucherSavedToast } from "../garage-voucher-impact";

/** Trạng thái và lệnh của mục Sao kê, sổ quỹ trong drawer phiếu. */
export function useGarageCashflowStatementLink(
  voucher: GarageCashflowRow,
  canUpdate: boolean,
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const query = useGarageCashflowStatementLinkQuery(voucher.id);
  const { link, unlink } = useGarageCashflowStatementMutations(voucher.id);
  const [picking, setPicking] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const impact = useGarageUnlinkImpactQuery(confirming ? voucher.id : null);
  const k = (key: string, params?: Record<string, unknown>) =>
    t(`v2.garageCashflow.statementLink.${key}`, params);
  const { data } = query;
  const line = data?.line ?? null;
  const sources = data?.sources ?? [];

  const fail = (error: unknown, key: string) =>
    showToast({
      title: extractV2ApiError(error, k(key)),
      variant: "destructive",
    });

  return {
    k,
    data,
    line,
    failed: query.isError,
    retry: () => void query.refetch(),
    canLink:
      canUpdate &&
      !!data &&
      !data.linked &&
      sources.length > 0 &&
      voucher.status !== "CANCELLED",
    /** Đã gắn mà không thấy dòng: chỉ người xem được cả hai nguồn mới biết chắc dòng đã xóa. */
    canUnlink: canUpdate && !!data?.linked && (!!line || sources.length === 2),
    needsSource: canUpdate && !!data && !data.linked && !sources.length,
    openLine: () =>
      line &&
      useV2GlobalDocumentDrawerStore.getState().openGlobalDocument({
        docType: "cashflow_management",
        recordId: line.id,
      }),
    picking,
    openPicker: () => setPicking(true),
    closePicker: () => setPicking(false),
    linking: link.isPending,
    linkLine: async (target: GarageStatementCandidate) => {
      try {
        const { issues } = await link.mutateAsync(target.id);
        setPicking(false);
        showToast(
          voucherSavedToast(
            k("linkDone", { code: target.voucherCode }),
            issues,
          ),
        );
      } catch (error) {
        fail(error, "linkError");
      }
    },
    confirming,
    /** Chạy thử lệnh gỡ: những gì đi theo. */
    impact,
    askUnlink: () => setConfirming(true),
    cancelUnlink: () => setConfirming(false),
    unlinking: unlink.isPending,
    unlinkLine: async () => {
      try {
        const { issues } = await unlink.mutateAsync();
        showToast(voucherSavedToast(k("unlinkDone"), issues));
      } catch (error) {
        fail(error, "unlinkError");
      }
      setConfirming(false);
    },
  };
}

export type GarageCashflowStatementLinkController = ReturnType<
  typeof useGarageCashflowStatementLink
>;
