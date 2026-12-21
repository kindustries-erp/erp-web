import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileSpreadsheet, RefreshCw } from "lucide-react";
import type { InvoiceRow } from "@/v2/core/invoices";
import type { V2DropdownItem } from "@/v2/shared/components/molecules/v2-dropdown";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { invoiceDrawerApi } from "../../api/invoiceDrawerApi";
import { invalidateInvoiceLists } from "../../api/mutations/invalidateInvoiceLists";

const K = "v2.invoices.drawerMenu";

/** Menu "Thao tác": đồng bộ lại từ Cổng thuế và mở drawer xuất Excel. */
export function useInvoiceDrawerMenu(
  invoice: InvoiceRow | undefined,
  canEdit: boolean,
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const client = useQueryClient();
  const [exportOpen, setExportOpen] = React.useState(false);

  const sync = useMutation({
    mutationFn: (id: string) => invoiceDrawerApi.syncDetail(id),
    onSuccess: (result) => {
      invalidateInvoiceLists(client);
      const clean = result.detailSynced && result.warnings.length === 0;
      showToast({
        title: clean
          ? t(`${K}.syncDone`, "Đã đồng bộ hóa đơn từ Cổng thuế")
          : t(`${K}.syncPartial`, "Đã đồng bộ, có mục cần xem lại"),
        description: result.warnings.join("; ") || undefined,
        variant: clean ? "success" : "warning",
      });
    },
    onError: (error) => {
      const title = t(`${K}.syncFailed`, "Không đồng bộ được hóa đơn");
      const code = extractV2ApiError(error, title);
      showToast({
        title,
        // API trả mã lỗi; mã lạ thì hiện nguyên văn.
        description: t(`${K}.errors.${code}`, code),
        variant: "destructive",
      });
    },
  });

  const items: V2DropdownItem[] = invoice
    ? [
        {
          key: "sync",
          label: sync.isPending
            ? t(`${K}.syncing`, "Đang đồng bộ...")
            : t(`${K}.sync`, "Đồng bộ từ GĐT"),
          icon: <RefreshCw className="h-4 w-4" />,
          loading: sync.isPending,
          disabled: !canEdit || sync.isPending,
          disabledReason: canEdit
            ? undefined
            : t(`${K}.noPermission`, "Bạn không có quyền cập nhật hóa đơn"),
          onClick: () => sync.mutate(invoice.id),
        },
        {
          key: "export",
          label: t(`${K}.exportExcel`, "Xuất Excel hóa đơn"),
          icon: <FileSpreadsheet className="h-4 w-4" />,
          onClick: () => setExportOpen(true),
        },
      ]
    : [];

  return { items, exportOpen, closeExport: () => setExportOpen(false) };
}
