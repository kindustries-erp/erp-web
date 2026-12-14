import * as React from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import {
  buildCoverageColumns,
  buildPostingRuleColumns,
  prefillRuleForm,
  useClassificationOptions,
  useRemovePostingRuleMutation,
  type PostingRule,
  type PostingRuleCoverageItem,
  type PostingRuleFormValue,
} from "@/v2/core/posting-rules";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";

const usePerm = (action: V2ErpAction) =>
  useV2HasPermission({
    collection: V2ErpResource.ACCOUNTING_CONFIGS,
    action,
  });

export function usePostingRulesPage() {
  const { t } = useV2Translation();
  const canCreate = usePerm(V2ErpAction.CREATE);
  const canUpdate = usePerm(V2ErpAction.UPDATE);
  const canDelete = usePerm(V2ErpAction.DELETE);
  const [drawer, setDrawer] = React.useState<{
    id: string | null;
    mode: "view" | "edit";
    initialValue?: PostingRuleFormValue;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<PostingRule | null>(
    null,
  );
  const { labelOf } = useClassificationOptions();

  const onListError = React.useCallback(
    (error: unknown) => {
      const fallback = t(
        "v2.postingRules.listLoadError",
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

  const open = React.useCallback(
    (id: string | null, mode: "view" | "edit") => setDrawer({ id, mode }),
    [],
  );
  const columns = React.useMemo(
    () => buildPostingRuleColumns(t, labelOf, (id) => open(id, "view")),
    [t, labelOf, open],
  );
  /** Đã có quy tắc đang tắt thì mở quy tắc đó, không thì tạo mới điền sẵn */
  const openMissing = React.useCallback(
    (item: PostingRuleCoverageItem) => {
      if (item.inactiveRuleId) {
        open(item.inactiveRuleId, canUpdate ? "edit" : "view");
      } else if (canCreate) {
        setDrawer({
          id: null,
          mode: "edit",
          initialValue: prefillRuleForm(item),
        });
      }
    },
    [canCreate, canUpdate, open],
  );
  const coverageColumns = React.useMemo(
    () => buildCoverageColumns(t, labelOf, openMissing),
    [t, labelOf, openMissing],
  );
  const rowActions = React.useCallback(
    (row: PostingRule): V2RowActionGroup[] => {
      const items: V2RowActionGroup["items"] = [
        {
          label: t("v2.postingRules.actions.view", "Xem chi tiết"),
          icon: <Eye className="h-3.5 w-3.5" />,
          onClick: () => open(row.id, "view"),
        },
      ];
      if (canUpdate)
        items.push({
          label: t("v2.postingRules.actions.edit", "Chỉnh sửa"),
          icon: <Pencil className="h-3.5 w-3.5" />,
          onClick: () => open(row.id, "edit"),
        });
      if (canDelete)
        items.push({
          label: t("v2.postingRules.actions.delete", "Xóa"),
          icon: <Trash2 className="h-3.5 w-3.5" />,
          variant: "danger",
          onClick: () => setDeleteTarget(row),
        });
      return [{ items }];
    },
    [canDelete, canUpdate, open, t],
  );

  const remove = useRemovePostingRuleMutation(t, () => setDeleteTarget(null));

  return {
    t,
    labelOf,
    columns,
    coverageColumns,
    rowActions,
    canCreate,
    canUpdate,
    drawer,
    setDrawer,
    open,
    deleteTarget,
    setDeleteTarget,
    remove,
    onListError,
  };
}
