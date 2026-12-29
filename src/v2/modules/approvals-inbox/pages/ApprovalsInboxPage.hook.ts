import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { ApprovalInboxRow } from "../api/approvalsInbox.dto";
import { useApprovalsInboxCountQuery } from "../api/queries/useApprovalsInboxCountQuery";
import {
  approvalTypeLabel,
  buildApprovalsInboxColumns,
} from "../components/approvals-inbox-table";
import { resolveApprovalHref } from "../data/approvalTargets";
import type { ApprovalsInboxPageProps } from "./ApprovalsInboxPage.type";

export const APPROVALS_ALL_TAB = "all";

export interface ApprovalsInboxTabDef {
  key: string;
  /** Loại gửi lên API; tab "Tất cả" không có. */
  docType?: string;
  label: string;
  count: number;
}

/** Trạng thái trang hộp duyệt: tab theo loại được quyền, cột và hành động mở chứng từ. */
export function useApprovalsInboxPage({
  branchId,
  onOpenPath,
}: ApprovalsInboxPageProps) {
  const { t } = useV2Translation();
  const count = useApprovalsInboxCountQuery(branchId);
  const refetchCount = count.refetch;

  const openRow = React.useCallback(
    (row: ApprovalInboxRow) => {
      const href = resolveApprovalHref(row.docType, row.id);
      if (href) onOpenPath(href);
    },
    [onOpenPath],
  );

  const columns = React.useMemo(
    () => buildApprovalsInboxColumns(t, openRow),
    [t, openRow],
  );

  const tabDefs = React.useMemo<ApprovalsInboxTabDef[]>(() => {
    const data = count.data;
    return [
      {
        key: APPROVALS_ALL_TAB,
        label: t("v2.approvalsInbox.tabs.all"),
        count: data?.total ?? 0,
      },
      ...(data?.types ?? []).map((type) => ({
        key: type,
        docType: type,
        label: approvalTypeLabel(type, t),
        count: data?.byType[type] ?? 0,
      })),
    ];
  }, [count.data, t]);

  const onListError = React.useCallback(
    (error: unknown) => {
      const fallback = t("v2.approvalsInbox.loadError");
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    },
    [t],
  );

  /** Ghi chú khi một loại còn nhiều dòng hơn mức API lấy về. */
  const truncatedNote = React.useCallback(
    (types: string[], limit: number): string | undefined =>
      types.length === 0
        ? undefined
        : t("v2.approvalsInbox.truncated", {
            limit,
            types: types.map((type) => approvalTypeLabel(type, t)).join(", "),
          }),
    [t],
  );

  return {
    t,
    branchId,
    columns,
    tabDefs,
    openRow,
    onListError,
    truncatedNote,
    refreshCount: React.useCallback(() => void refetchCount(), [refetchCount]),
  };
}
