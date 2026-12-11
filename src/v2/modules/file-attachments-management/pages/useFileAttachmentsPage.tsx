import * as React from "react";
import { Eye, Trash2 } from "lucide-react";
import type { V2FilterGroup } from "@/v2/shared/components";
import { formatMimeTypeLabel } from "@/v2/shared/components/organisms/v2-attachments-panel/V2AttachmentsPanel.helper";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import { useV2TablePreferencesStore } from "@/v2/shared/preferences/useV2TablePreferencesStore";
import { applyV2SystemView } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import type {
  V2FetchOptionsParams,
  V2RowActionGroup,
} from "@/v2/shared/types/v2-table";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { fileAttachmentsV2Api } from "../api/fileAttachmentsApi";
import { usePurgeFlow } from "./usePurgeFlow";
import { buildFileAttachmentsColumns } from "../components/organisms/file-attachment-table/FileAttachmentTable.columns";
import { fileAttachmentsViewVisibility } from "../components/organisms/file-attachment-table/FileAttachmentTable.views";
import type { FileAttachment } from "../domain/entities/fileAttachment";

const TABLE_ID = "erp-file-attachments-table";
export const FILES_ALL_KEY = "all";
export const FILES_DELETED_KEY = "deleted";

export function useFileAttachmentsPage() {
  const { t } = useV2Translation();
  const canPurge = useV2HasPermission({
    collection: V2ErpResource.ATTACHMENTS,
    action: V2ErpAction.PURGE,
  });
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.ATTACHMENTS,
    action: V2ErpAction.UPDATE,
  });
  const {
    drawer: detailId,
    setDrawer: setDetailId,
    renderSlots: renderDetailDrawers,
  } = useV2DockedDrawerSlots<string>((id) => `file-detail:${id}`);
  const {
    drawer: ownerTarget,
    setDrawer: setOwnerTarget,
    renderSlots: renderOwnerDrawers,
  } = useV2DockedDrawerSlots<{
    ownerType: string;
    ownerId: string;
  }>((o) => `file-owner:${o.ownerType}:${o.ownerId}`);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [filterKey, setFilterKey] = React.useState(FILES_ALL_KEY);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [view, setView] = React.useState(
    () =>
      useV2TablePreferencesStore.getState().tables[TABLE_ID]?.views
        ?.activeKey ?? "overview",
  );
  const [tableKey, setTableKey] = React.useState(0);
  const isDeleted = filterKey === FILES_DELETED_KEY;
  const filter = React.useMemo(
    () => (isDeleted ? { deleted: "only" as const } : {}),
    [isDeleted],
  );
  const { purgeIds, setPurgeIds, confirmPurge, purging } = usePurgeFlow(t, () =>
    setSelected([]),
  );

  React.useEffect(() => {
    if (!useV2TablePreferencesStore.getState().tables[TABLE_ID]?.columns) {
      applyV2SystemView(
        TABLE_ID,
        "overview",
        fileAttachmentsViewVisibility.overview,
      );
    }
  }, []);

  const toast = useV2ToastStore.getState().showToast;
  const onListError = React.useCallback(
    (error: unknown) => {
      const fallback = t(
        "v2.fileAttachments.listLoadError",
        "Không thể tải danh sách",
      );
      toast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    },
    [t, toast],
  );

  const changeFilter = React.useCallback((key: string) => {
    setFilterKey(key);
    setSelected([]);
    setTableKey((n) => n + 1);
  }, []);

  const filterGroup = React.useMemo<V2FilterGroup>(
    () => ({
      title: t("v2.fileAttachments.filters.title", "Bộ lọc có sẵn"),
      items: [
        {
          key: FILES_ALL_KEY,
          label: t("v2.fileAttachments.filters.all", "Tất cả"),
        },
        {
          key: FILES_DELETED_KEY,
          label: t("v2.fileAttachments.filters.deleted", "Đã xóa"),
        },
      ],
      activeKey: filterKey,
      onChange: changeFilter,
      allKey: FILES_ALL_KEY,
    }),
    [changeFilter, filterKey, t],
  );

  const columns = React.useMemo(
    () => buildFileAttachmentsColumns(t, setDetailId),
    [t],
  );

  const rowActions = React.useCallback(
    (row: FileAttachment): V2RowActionGroup[] => {
      const items: V2RowActionGroup["items"] = [
        {
          label: t("v2.fileAttachments.actions.view", "Xem chi tiết"),
          icon: <Eye className="h-3.5 w-3.5" />,
          onClick: () => setDetailId(row.id),
        },
      ];
      if (isDeleted && canPurge)
        items.push({
          label: t("v2.fileAttachments.actions.purge", "Xóa vĩnh viễn"),
          icon: <Trash2 className="h-3.5 w-3.5" />,
          variant: "danger",
          onClick: () => setPurgeIds([row.id]),
        });
      return [{ items }];
    },
    [canPurge, isDeleted, t],
  );

  const fetchOptions = React.useCallback(
    async (params: V2FetchOptionsParams) => {
      const res = await fileAttachmentsV2Api.options(params, filter);
      if (params.columnKey === "ownerType") {
        return {
          ...res,
          items: res.items.map((opt) => ({
            ...opt,
            label: t(
              `v2.fileAttachments.owners.${opt.value}`,
              opt.label ?? String(opt.value),
            ),
          })),
        };
      }
      if (params.columnKey === "category") {
        return {
          ...res,
          items: res.items.map((opt) => ({
            ...opt,
            label: t(
              `v2.attachmentsPanel.categories.${opt.value}`,
              opt.label ?? String(opt.value),
            ),
          })),
        };
      }
      if (params.columnKey === "origin") {
        return {
          ...res,
          items: res.items.map((opt) => ({
            ...opt,
            label: t(
              `v2.fileAttachments.origins.${opt.value}`,
              opt.label ?? String(opt.value),
            ),
          })),
        };
      }
      if (params.columnKey === "mimeType") {
        return {
          ...res,
          items: res.items.map((opt) => ({
            ...opt,
            label: formatMimeTypeLabel(String(opt.value), t),
          })),
        };
      }
      if (params.columnKey === "createdBy") {
        return {
          ...res,
          items: res.items.map((opt) => ({
            ...opt,
            label:
              opt.value === "__SYSTEM__"
                ? t("v2.fileAttachments.systemUploader", "Hệ thống")
                : (opt.label ?? String(opt.value)),
          })),
        };
      }
      return res;
    },
    [filter, t],
  );

  const selectView = (key: string) => {
    setView(key);
    const visibility =
      fileAttachmentsViewVisibility[
        key as keyof typeof fileAttachmentsViewVisibility
      ];
    if (visibility) {
      applyV2SystemView(TABLE_ID, key, visibility);
      setTableKey((n) => n + 1);
    }
  };

  return {
    t,
    tableId: TABLE_ID,
    tableKey,
    columns,
    rowActions,
    fetchOptions,
    filter,
    filterGroup,
    isDeleted,
    canPurge,
    canUpdate,
    view,
    selectView,
    onListError,
    selected,
    setSelected,
    detailId,
    setDetailId,
    renderDetailDrawers,
    ownerTarget,
    setOwnerTarget,
    renderOwnerDrawers,
    settingsOpen,
    setSettingsOpen,
    purgeIds,
    setPurgeIds,
    confirmPurge,
    purging,
  };
}

export type FileAttachmentsPageState = ReturnType<
  typeof useFileAttachmentsPage
>;
