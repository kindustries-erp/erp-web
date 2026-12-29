import * as React from "react";
import { createV2OwnerFilesApi, useV2OwnerFilesQuery } from "@/v2/shared/files";
import { invoiceFilesPath } from "../api/invoiceFilesPath";
import type {
  InvoiceDetailMode,
  InvoiceDetailTabKey,
  InvoiceRow,
  UpdateInvoicePayload,
} from "../domain/invoice.types";
import { mainTabOf } from "./invoiceDrawerTabs.rule";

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
  const [tab, setTab] = React.useState<InvoiceDetailTabKey>(initialTab);
  /** Vị trí gần nhất trong tab Chi tiết, để quay lại đúng tab con. */
  const [detailTab, setDetailTab] = React.useState<InvoiceDetailTabKey>("info");
  const [sideCollapsed, setSideCollapsed] = React.useState(false);
  /** Tab Tài liệu & PDF nhớ riêng: thu gọn sẵn cho PDF rộng, trừ khi đang sửa. */
  const [documentsSideCollapsed, setDocumentsSideCollapsed] = React.useState(
    mode !== "edit",
  );
  const [branchIds, setBranchIds] = React.useState(() => branchIdsOf(invoice));
  const [notes, setNotes] = React.useState(() => notesOf(invoice));
  const [categoryId, setCategoryId] = React.useState<string | null>(
    () => invoice.categoryId ?? null,
  );

  React.useEffect(() => {
    setDrawerMode(mode);
    if (mode === "edit") setDocumentsSideCollapsed(false);
  }, [mode, invoice.id]);

  React.useEffect(() => {
    setTab(initialTab);
    if (mainTabOf(initialTab) === "detail") setDetailTab(initialTab);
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
    () => createV2OwnerFilesApi(invoiceFilesPath(invoice.id)),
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

  const changeTab = (next: InvoiceDetailTabKey) => {
    setTab(next);
    if (mainTabOf(next) === "detail") setDetailTab(next);
  };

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
    detailTab,
    setTab: changeTab,
    sideCollapsed: tab === "documents" ? documentsSideCollapsed : sideCollapsed,
    setSideCollapsed:
      tab === "documents" ? setDocumentsSideCollapsed : setSideCollapsed,
    startEdit: () => {
      // Form sửa nằm ở cột phải của tab Chi tiết: mở lại cột nếu đang thu gọn.
      changeTab("info");
      setSideCollapsed(false);
      setDocumentsSideCollapsed(false);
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
