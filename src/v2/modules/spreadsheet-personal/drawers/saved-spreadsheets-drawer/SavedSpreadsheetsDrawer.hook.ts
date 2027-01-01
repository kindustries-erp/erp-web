import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { spreadsheetPersonalApi } from "../../api/spreadsheetPersonalApi";
import type {
  SpreadsheetPersonalDetail,
  SpreadsheetPersonalSummary,
} from "../../api/spreadsheetPersonalApi.types";
import {
  useSpreadsheetPersonalMutations,
  useSpreadsheetPersonalListQuery,
} from "../../api/useSpreadsheetPersonalQueries";
import { notify } from "../../utils/notify";

export function useSavedSpreadsheetsDrawer({
  open,
  onSelectWorkbook,
  onClose,
}: {
  open: boolean;
  onSelectWorkbook: (detail: SpreadsheetPersonalDetail) => void;
  onClose: () => void;
}) {
  const { t } = useV2Translation();
  const [search, setSearch] = React.useState("");
  const [deleteTarget, setDeleteTarget] =
    React.useState<SpreadsheetPersonalSummary | null>(null);
  const [loadingId, setLoadingId] = React.useState<string | null>(null);

  const listQuery = useSpreadsheetPersonalListQuery(
    { page: 1, pageSize: 50, search: search.trim() || undefined },
    open,
  );
  const { duplicateMutation, removeMutation } =
    useSpreadsheetPersonalMutations();

  const handleOpenItem = async (id: string) => {
    setLoadingId(id);
    try {
      const detail = await spreadsheetPersonalApi.getById(id);
      onSelectWorkbook(detail);
      onClose();
    } finally {
      setLoadingId(null);
    }
  };

  const handleDuplicate = async (id: string) => {
    await duplicateMutation.mutateAsync(id);
    notify.success(
      t("v2.spreadsheet.toast.duplicatedSuccess", "Đã nhân bản bảng tính"),
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await removeMutation.mutateAsync(deleteTarget.id);
    notify.success(
      t("v2.spreadsheet.toast.deletedSuccess", "Đã xóa bảng tính"),
    );
    setDeleteTarget(null);
  };

  return {
    search,
    setSearch,
    items: listQuery.data?.items ?? [],
    isLoading: listQuery.isLoading,
    loadingId,
    deleteTarget,
    setDeleteTarget,
    isDeleting: removeMutation.isPending,
    handleOpenItem,
    handleDuplicate,
    handleConfirmDelete,
  };
}
