import * as React from "react";
import { createV2OwnerFilesApi, useV2OwnerFilesQuery } from "@/v2/shared/files";
import type {
  InvoiceDetailMode,
  InvoiceDetailTabKey,
  InvoiceRow,
  UpdateInvoicePayload,
} from "../domain/invoice.types";

const branchIdsOf = (invoice: InvoiceRow) =>
  invoice.branchIds ?? (invoice.branchId ? [invoice.branchId] : []);

const notesOf = (invoice: InvoiceRow) => invoice.notes ?? invoice.note ?? "";

const sameIds = (a: string[], b: string[]) =>
  [...a].sort().join("|") === [...b].sort().join("|");

/** Quản lý tab, chế độ xem/sửa và form chi nhánh, ghi chú của drawer chi tiết hóa đơn */
export function useInvoiceShapeDetailDrawer(
  invoice: InvoiceRow,
  open: boolean,
  mode: InvoiceDetailMode,
  initialTab: InvoiceDetailTabKey,
  onSave?: (payload: UpdateInvoicePayload) => Promise<void>,
) {
  const [drawerMode, setDrawerMode] = React.useState<InvoiceDetailMode>(mode);
  const [tab, setTab] = React.useState<string>(initialTab);
  const [branchIds, setBranchIds] = React.useState(() => branchIdsOf(invoice));
  const [notes, setNotes] = React.useState(() => notesOf(invoice));
  const [categoryId, setCategoryId] = React.useState<string | null>(
    () => invoice.categoryId ?? null,
  );

  React.useEffect(() => {
    setDrawerMode(mode);
  }, [mode, invoice.id]);

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab, invoice.id]);

  const reset = React.useCallback(() => {
    setBranchIds(branchIdsOf(invoice));
    setNotes(notesOf(invoice));
    setCategoryId(invoice.categoryId ?? null);
  }, [invoice]);

  React.useEffect(() => {
    reset();
  }, [reset]);

  const api = React.useMemo(
    () => createV2OwnerFilesApi(`/api/v2/invoices/${invoice.id}/attachments`),
    [invoice.id],
  );
  const files = useV2OwnerFilesQuery(api, open);
  const isPosted =
    invoice.posting === "POSTED" || invoice.postingStatus === "POSTED";
  const categoryChanged = categoryId !== (invoice.categoryId ?? null);
  const dirty =
    drawerMode === "edit" &&
    (categoryChanged ||
      notes !== notesOf(invoice) ||
      !sameIds(branchIds, branchIdsOf(invoice)));

  const handleSave = async () => {
    if (!onSave) return;
    await onSave({
      ...(isPosted ? {} : { branchIds }),
      notes: notes.trim() || null,
      // Chỉ gửi khi đổi: danh mục cũ đã ngừng dùng không làm hỏng lệnh lưu
      ...(categoryChanged ? { categoryId } : {}),
    });
    setDrawerMode("view");
  };

  return {
    drawerMode,
    tab,
    setTab,
    startEdit: () => {
      setTab("info");
      setDrawerMode("edit");
    },
    cancelEdit: () => {
      reset();
      setDrawerMode("view");
    },
    dirty,
    branchIds,
    setBranchIds,
    notes,
    setNotes,
    categoryId,
    setCategoryId,
    api,
    attachmentCount: files.data?.items.length || undefined,
    isPosted,
    handleSave,
  };
}

export type InvoiceDrawerState = ReturnType<typeof useInvoiceShapeDetailDrawer>;
