import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import type {
  InvoiceDirection,
  InvoiceRow,
  UpdateInvoicePayload,
} from "@/v2/core/invoices";
import type { V2ToastPayload } from "@/v2/shared/stores/useV2ToastStore";
import { invoicesFinanceApi } from "../api/financeInvoiceV2Api";
import { useInvoiceMutations } from "../api/mutations/useInvoiceMutations";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  downloadInvoicePdf,
  downloadInvoiceXml,
} from "./invoiceFileDownload.helper";

type Translate = (key: string, fallback?: string) => string;

/** Hành động ghi/tải cho màn danh sách hóa đơn V2 (lưu, xóa, đối soát, tải tệp, mở cấu hình) */
export function useInvoicePageActions(
  t: Translate,
  showToast: (payload: V2ToastPayload) => void,
  detailId?: string,
) {
  const queryClient = useQueryClient();
  const { updateInvoice, deleteInvoice, setCategory } = useInvoiceMutations();
  const [bulkCategory, setBulkCategory] = React.useState<{
    ids: string[];
    direction: InvoiceDirection;
  } | null>(null);
  const [netOffTarget, setNetOffTarget] = React.useState<InvoiceRow | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = React.useState<InvoiceRow | null>(
    null,
  );

  const handleSaveDetail = async (
    payload: UpdateInvoicePayload,
    targetId?: string,
  ) => {
    const id = targetId ?? detailId;
    if (!id) return;
    try {
      await updateInvoice.mutateAsync({ id, payload });
      showToast({
        title: t("v2.invoices.detail.updateSuccess", "Đã cập nhật hóa đơn"),
        variant: "success",
      });
    } catch {
      showToast({
        title: t(
          "v2.invoices.detail.updateFailed",
          "Cập nhật hóa đơn thất bại",
        ),
        variant: "destructive",
      });
      throw new Error("update_failed");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteInvoice.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      showToast({
        title: t("v2.invoices.detail.deleteSuccess", "Đã xóa hóa đơn nháp"),
        variant: "success",
      });
    } catch {
      showToast({
        title: t("v2.invoices.detail.deleteFailed", "Không thể xóa hóa đơn"),
        variant: "destructive",
      });
    }
  };

  const handleBulkCategory = async (categoryId: string | null) => {
    if (!bulkCategory) return;
    try {
      await setCategory.mutateAsync({ ids: bulkCategory.ids, categoryId });
      setBulkCategory(null);
      showToast({
        title: t("v2.invoices.bulkCategory.success", "Đã đổi phân loại"),
        variant: "success",
      });
    } catch (error) {
      const title = t(
        "v2.invoices.bulkCategory.failed",
        "Không đổi được phân loại",
      );
      showToast({
        title,
        description: extractV2ApiError(error, title),
        variant: "destructive",
      });
    }
  };

  const handleSelectNetOff = async (
    items: { id: string; amount: number }[],
  ) => {
    if (!netOffTarget || items.length === 0) return;
    try {
      await invoicesFinanceApi.linkVouchers(
        netOffTarget.id,
        items.map((item) => ({
          bankTransactionId: item.id,
          netOffAmount: item.amount,
        })),
      );
      setNetOffTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["finance-invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["invoices-finance"] });
    } catch {
      showToast({
        title: t(
          "v2.invoices.detail.updateFailed",
          "Cập nhật hóa đơn thất bại",
        ),
        variant: "destructive",
      });
    }
  };

  const openConfig = (direction: InvoiceDirection) => {
    const moduleKey = direction === "IN" ? "INVOICE_IN" : "INVOICE_OUT";
    window.history.pushState(null, "", `/custom-fields?module=${moduleKey}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  return {
    savingDetail: updateInvoice.isPending,
    bulkCategory,
    setBulkCategory,
    savingCategory: setCategory.isPending,
    handleBulkCategory,
    handleSaveDetail,
    netOffTarget,
    setNetOffTarget,
    handleSelectNetOff,
    deleteTarget,
    setDeleteTarget,
    deletingInvoice: deleteInvoice.isPending,
    handleConfirmDelete,
    onDownloadXml: (row: InvoiceRow) =>
      void downloadInvoiceXml(row.id, showToast, t),
    onDownloadPdf: (row: InvoiceRow) =>
      void downloadInvoicePdf(row.id, showToast, t),
    openConfig,
  };
}
