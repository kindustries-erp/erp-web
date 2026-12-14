import * as React from "react";
import { createV2OwnerFilesApi, useV2OwnerFilesQuery } from "@/v2/shared/files";
import type {
  InvoiceDetailMode,
  InvoiceRow,
  UpdateInvoicePayload,
} from "../domain/invoice.types";

/** Quản lý state chế độ xem/sửa và form chi nhánh, ghi chú của drawer chi tiết hóa đơn */
export function useInvoiceShapeDetailDrawer(
  invoice: InvoiceRow,
  open: boolean,
  mode: InvoiceDetailMode,
  onSave?: (payload: UpdateInvoicePayload) => Promise<void>,
) {
  const [drawerMode, setDrawerMode] = React.useState<InvoiceDetailMode>(mode);
  const [branchIds, setBranchIds] = React.useState<string[]>(
    () => invoice.branchIds ?? (invoice.branchId ? [invoice.branchId] : []),
  );
  const [notes, setNotes] = React.useState<string>(
    () => invoice.notes ?? invoice.note ?? "",
  );

  const [categoryId, setCategoryId] = React.useState<string | null>(
    () => invoice.categoryId ?? null,
  );

  React.useEffect(() => {
    setDrawerMode(mode);
  }, [mode, invoice.id]);

  React.useEffect(() => {
    setBranchIds(
      invoice.branchIds ?? (invoice.branchId ? [invoice.branchId] : []),
    );
    setNotes(invoice.notes ?? invoice.note ?? "");
    setCategoryId(invoice.categoryId ?? null);
  }, [invoice]);

  const api = React.useMemo(
    () => createV2OwnerFilesApi(`/api/v2/invoices/${invoice.id}/attachments`),
    [invoice.id],
  );
  const files = useV2OwnerFilesQuery(api, open);
  const isPosted =
    invoice.posting === "POSTED" || invoice.postingStatus === "POSTED";

  const handleSave = async () => {
    if (!onSave) return;
    await onSave({
      ...(isPosted ? {} : { branchIds }),
      notes: notes.trim() || null,
      // Chỉ gửi khi đổi: danh mục cũ đã ngừng dùng không làm hỏng lệnh lưu
      ...(categoryId === (invoice.categoryId ?? null) ? {} : { categoryId }),
    });
    setDrawerMode("view");
  };

  return {
    drawerMode,
    setDrawerMode,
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
