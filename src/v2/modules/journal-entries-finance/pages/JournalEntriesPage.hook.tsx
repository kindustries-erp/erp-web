import * as React from "react";
import { Ban, CheckCircle2, Eye, Trash2, XCircle } from "lucide-react";
import {
  buildJournalEntryColumns,
  useJournalFlow,
  type JournalEntry,
} from "@/v2/core/journal-entries";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2UrlParam } from "@/v2/shared/hooks/useV2UrlParam";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";

const usePerm = (action: V2ErpAction) =>
  useV2HasPermission({ collection: V2ErpResource.JOURNAL_ENTRIES, action });

export function useJournalEntriesPage() {
  const canCreate = usePerm(V2ErpAction.CREATE);
  const canUpdate = usePerm(V2ErpAction.UPDATE);
  const canDelete = usePerm(V2ErpAction.DELETE);
  const canApprove = usePerm(V2ErpAction.APPROVE);
  const canReject = usePerm(V2ErpAction.REJECT);
  // Bút toán đang mở nằm trên URL (`?open=<id>`): hộp duyệt và link chia sẻ mở thẳng được.
  const [detailId, setDetailId] = useV2UrlParam("open");
  const [syncOpen, setSyncOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<string[]>([]);
  const flow = useJournalFlow(() => {
    setSelected([]);
    setDetailId(null);
  });
  const { t, ask, askApprove } = flow;

  const onListError = React.useCallback(
    (error: unknown) => {
      const fallback = t(
        "v2.journalEntries.listLoadError",
        "Không thể tải danh sách",
      );
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    },
    [t],
  );

  const columns = React.useMemo(
    () => buildJournalEntryColumns(t, setDetailId),
    [t],
  );

  const rowActions = (row: JournalEntry): V2RowActionGroup[] => {
    const items: V2RowActionGroup["items"] = [
      {
        label: t("v2.journalEntries.actions.view", "Xem chi tiết"),
        icon: <Eye className="h-3.5 w-3.5" />,
        onClick: () => setDetailId(row.id),
      },
    ];
    const pending = row.status === "PENDING";
    if (pending && canApprove)
      items.push({
        label: t("v2.journalEntries.actions.approve", "Duyệt"),
        icon: <CheckCircle2 className="h-3.5 w-3.5" />,
        onClick: () => askApprove([row.id]),
      });
    if (pending && canReject)
      items.push({
        label: t("v2.journalEntries.actions.reject", "Từ chối"),
        icon: <XCircle className="h-3.5 w-3.5" />,
        onClick: () => ask("reject", row.id),
      });
    if (pending && canDelete)
      items.push({
        label: t("v2.journalEntries.actions.remove", "Xóa"),
        icon: <Trash2 className="h-3.5 w-3.5" />,
        variant: "danger",
        onClick: () => ask("remove", row.id),
      });
    if (row.status === "POSTED" && canApprove)
      items.push({
        label: t("v2.journalEntries.actions.cancel", "Hủy bút toán"),
        icon: <Ban className="h-3.5 w-3.5" />,
        variant: "danger",
        onClick: () => ask("cancel", row.id),
      });
    return [{ items }];
  };

  return {
    t,
    flow,
    columns,
    rowActions,
    canCreate,
    canUpdate,
    canDelete,
    canApprove,
    canReject,
    detailId,
    setDetailId,
    syncOpen,
    setSyncOpen,
    selected,
    setSelected,
    onListError,
  };
}
